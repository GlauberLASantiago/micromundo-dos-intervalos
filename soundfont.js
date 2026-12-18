// FluidR3_GM via midi-js-soundfonts. Os arquivos remotos são lidos como dados.
class SoundFontEngine {
  static base = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';

  constructor({ context, output, instrument = 'acoustic_grand_piano', notify = () => {} }) {
    this.context = context;
    this.output = output;
    this.notify = notify;
    this.instrument = instrument;
    this.instrumentCache = new Map();
    this.decodedSampleCache = new Map();
    this.voices = new Set();
    this.volume = 0.8;
    this.generation = 0;
    this.selection = 0;
  }

  // Compartilha também promessas em andamento. Uma falha permite nova tentativa.
  cached(cache, key, limit, load) {
    if (cache.has(key)) {
      const hit = cache.get(key);
      cache.delete(key);
      cache.set(key, hit);
      return hit;
    }
    const result = load().catch(error => {
      if (cache.get(key) === result) cache.delete(key);
      throw error;
    });
    cache.set(key, result);
    if (cache.size > limit) cache.delete(cache.keys().next().value);
    return result;
  }

  loadInstrument(name) {
    if (!/^[a-z0-9_]+$/.test(name)) throw new Error('Nome de instrumento inválido.');
    return this.cached(this.instrumentCache, name, 4, async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      try {
        const response = await fetch(SoundFontEngine.base + name + '-mp3.js', {
          signal: controller.signal, credentials: 'omit'
        });
        if (!response.ok) throw new Error('Instrumento indisponível (' + response.status + ').');
        const text = await response.text();
        const samples = new Map();
        // O formato MIDI.js inclui uma atribuição e uma vírgula final fora do JSON.
        for (const match of text.matchAll(/"([A-G])([b#]?)(\d)"\s*:\s*"data:audio\/(?:mp3|mpeg);base64,([A-Za-z0-9+/=]+)"/g)) {
          const [, letter, accidental, octave, base64] = match;
          const pitch = {C:0, D:2, E:4, F:5, G:7, A:9, B:11}[letter];
          const midi = 12 * (Number(octave) + 1) + pitch + ({'':0, b:-1, '#':1}[accidental]);
          samples.set(midi, base64);
        }
        if (!samples.size) throw new Error('Arquivo de instrumento sem amostras.');
        return samples;
      } finally {
        clearTimeout(timeout);
      }
    });
  }

  async setInstrument(name) {
    const selection = ++this.selection;
    this.notify('Carregando instrumento…');
    try {
      this.loading = this.loadInstrument(name);
      await this.loading;
      if (selection !== this.selection) return false;
      this.instrument = name;
      this.notify('');
      return true;
    } catch (error) {
      if (selection !== this.selection) return false;
      this.notify('Falha ao carregar. Verifique a conexão e tente selecionar novamente.', true);
      throw error;
    } finally {
      if (selection === this.selection) this.loading = null;
    }
  }

  async ready() {
    const ctx = this.context();
    if (ctx.state !== 'running') await ctx.resume();
    if (ctx.state !== 'running') throw new Error('O navegador bloqueou o áudio.');
    return ctx;
  }

  async ensureNote(midi, name = this.instrument) {
    const samples = await this.loadInstrument(name);
    // Amostras adjacentes cobrem eventuais lacunas sem alterar a altura pedida.
    const pitch = samples.has(midi) ? midi : [...samples.keys()].reduce((a,b) =>
      Math.abs(b - midi) < Math.abs(a - midi) ? b : a);
    const buffer = await this.cached(this.decodedSampleCache, name + ':' + pitch, 96, async () => {
      const bytes = Uint8Array.from(atob(samples.get(pitch)), c => c.charCodeAt(0));
      return new Promise((resolve, reject) => this.context().decodeAudioData(bytes.buffer, resolve, reject));
    });
    return { buffer, rate: 2 ** ((midi - pitch) / 12) };
  }

  async preloadNotes(notes) {
    const generation = this.generation;
    await this.ready();
    while (this.loading) await this.loading;
    // Se a escolha mudar durante o preparo, aguarde o novo timbre antes de começar.
    let name;
    do {
      if (generation !== this.generation) return;
      name = this.instrument;
      await Promise.all([...new Set(notes)].map(midi => this.ensureNote(midi, name)));
    } while (name !== this.instrument);
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value) || 0));
  }

  async playNote(midi, seconds, volume = this.volume, {live=false, when} = {}) {
    const generation = this.generation;
    const ctx = await this.ready();
    // Durante uma sequência, continue no timbre anterior até o novo estar pronto.
    if (!live) while (this.loading) await this.loading;
    if (generation !== this.generation) return;
    const name = this.instrument;
    const { buffer, rate } = await this.ensureNote(midi, name);
    if (generation !== this.generation || name !== this.instrument) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    const start = when ?? ctx.currentTime;
    const end = start + seconds;
    if (end <= ctx.currentTime) return;
    const release = Math.min(.035, seconds / 4);
    const voice = {source, gain, ctx};
    source.buffer = buffer;
    source.playbackRate.value = rate;
    // Para ligaduras maiores que a amostra, repita apenas a parte sustentada.
    if (seconds * rate > buffer.duration) {
      const wave = buffer.getChannelData(0);
      const crossing = fraction => {
        let i = Math.floor(buffer.length * fraction);
        const limit = Math.min(buffer.length - 1, i + Math.ceil(buffer.sampleRate * .04));
        while (i < limit && !(wave[i - 1] <= 0 && wave[i] > 0)) i++;
        return i / buffer.sampleRate;
      };
      source.loopStart = crossing(.44);
      source.loopEnd = crossing(.78);
      source.loop = true;
    }
    source.connect(gain);
    gain.connect(this.output(ctx));
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(.006, seconds / 4));
    gain.gain.setValueAtTime(volume, end - release);
    gain.gain.linearRampToValueAtTime(0, end);
    source.onended = () => {
      this.voices.delete(voice);
      source.disconnect();
      gain.disconnect();
    };
    this.voices.add(voice);
    source.start(start);
    source.stop(end);
    return voice;
  }

  stopNote(voice) {
    if (!this.voices.delete(voice)) return;
    const {ctx, source, gain} = voice, now = ctx.currentTime;
    if (gain.gain.cancelAndHoldAtTime) gain.gain.cancelAndHoldAtTime(now);
    else {
      const level = gain.gain.value;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(level, now);
    }
    gain.gain.linearRampToValueAtTime(0, now + .02);
    source.stop(now + .025);
  }

  stopAll() {
    this.generation++;
    for (const voice of this.voices) this.stopNote(voice);
  }
}
