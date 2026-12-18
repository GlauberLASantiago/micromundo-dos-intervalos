// Programas General MIDI 1–128, na ordem de FluidR3_GM/names.json.
const instrumentFamilies = [
  ['Pianos', [
    ['acoustic_grand_piano','Piano de cauda'], ['bright_acoustic_piano','Piano brilhante'],
    ['electric_grand_piano','Piano de cauda elétrico'], ['honkytonk_piano','Piano honky-tonk'],
    ['electric_piano_1','Piano elétrico 1'], ['electric_piano_2','Piano elétrico 2'],
    ['harpsichord','Cravo'], ['clavinet','Clavinete']
  ]],
  ['Percussão melódica', [
    ['celesta','Celesta'], ['glockenspiel','Glockenspiel'], ['music_box','Caixa de música'],
    ['vibraphone','Vibrafone'], ['marimba','Marimba'], ['xylophone','Xilofone'],
    ['tubular_bells','Sinos tubulares'], ['dulcimer','Dulcimer']
  ]],
  ['Órgãos e palhetas livres', [
    ['drawbar_organ','Órgão de barras'], ['percussive_organ','Órgão percussivo'],
    ['rock_organ','Órgão de rock'], ['church_organ','Órgão de igreja'],
    ['reed_organ','Harmônio'], ['accordion','Acordeão'], ['harmonica','Gaita'], ['tango_accordion','Bandoneón']
  ]],
  ['Violões e guitarras', [
    ['acoustic_guitar_nylon','Violão de náilon'], ['acoustic_guitar_steel','Violão de aço'],
    ['electric_guitar_jazz','Guitarra jazz'], ['electric_guitar_clean','Guitarra limpa'],
    ['electric_guitar_muted','Guitarra abafada'], ['overdriven_guitar','Guitarra com overdrive'],
    ['distortion_guitar','Guitarra com distorção'], ['guitar_harmonics','Harmônicos de guitarra']
  ]],
  ['Baixos', [
    ['acoustic_bass','Baixo acústico'], ['electric_bass_finger','Baixo elétrico com dedos'],
    ['electric_bass_pick','Baixo elétrico com palheta'], ['fretless_bass','Baixo sem trastes'],
    ['slap_bass_1','Baixo slap 1'], ['slap_bass_2','Baixo slap 2'],
    ['synth_bass_1','Baixo sintetizado 1'], ['synth_bass_2','Baixo sintetizado 2']
  ]],
  ['Cordas e tímpanos', [
    ['violin','Violino'], ['viola','Viola'], ['cello','Violoncelo'], ['contrabass','Contrabaixo'],
    ['tremolo_strings','Cordas em trêmulo'], ['pizzicato_strings','Cordas em pizzicato'],
    ['orchestral_harp','Harpa de orquestra'], ['timpani','Tímpanos']
  ]],
  ['Conjuntos e vozes', [
    ['string_ensemble_1','Conjunto de cordas 1'], ['string_ensemble_2','Conjunto de cordas 2'],
    ['synth_strings_1','Cordas sintetizadas 1'], ['synth_strings_2','Cordas sintetizadas 2'],
    ['choir_aahs','Coro em “a”'], ['voice_oohs','Vozes em “u”'],
    ['synth_choir','Coro sintetizado'], ['orchestra_hit','Ataque de orquestra']
  ]],
  ['Metais', [
    ['trumpet','Trompete'], ['trombone','Trombone'], ['tuba','Tuba'], ['muted_trumpet','Trompete com surdina'],
    ['french_horn','Trompa'], ['brass_section','Naipe de metais'],
    ['synth_brass_1','Metais sintetizados 1'], ['synth_brass_2','Metais sintetizados 2']
  ]],
  ['Madeiras de palheta', [
    ['soprano_sax','Sax soprano'], ['alto_sax','Sax alto'], ['tenor_sax','Sax tenor'],
    ['baritone_sax','Sax barítono'], ['oboe','Oboé'], ['english_horn','Corne inglês'],
    ['bassoon','Fagote'], ['clarinet','Clarinete']
  ]],
  ['Flautas e apitos', [
    ['piccolo','Flautim'], ['flute','Flauta transversal'], ['recorder','Flauta doce'],
    ['pan_flute','Flauta de Pã'], ['blown_bottle','Sopro em garrafa'],
    ['shakuhachi','Shakuhachi'], ['whistle','Assobio'], ['ocarina','Ocarina']
  ]],
  ['Solos de sintetizador', [
    ['lead_1_square','Onda quadrada'], ['lead_2_sawtooth','Onda dente de serra'],
    ['lead_3_calliope','Calíope'], ['lead_4_chiff','Chiff'], ['lead_5_charang','Charang'],
    ['lead_6_voice','Voz sintetizada'], ['lead_7_fifths','Quintas'], ['lead_8_bass__lead','Baixo e solo']
  ]],
  ['Fundos de sintetizador', [
    ['pad_1_new_age','New age'], ['pad_2_warm','Suave'], ['pad_3_polysynth','Polissintetizador'],
    ['pad_4_choir','Coro'], ['pad_5_bowed','Arco'], ['pad_6_metallic','Metálico'],
    ['pad_7_halo','Halo'], ['pad_8_sweep','Varredura']
  ]],
  ['Efeitos de sintetizador', [
    ['fx_1_rain','Chuva'], ['fx_2_soundtrack','Trilha sonora'], ['fx_3_crystal','Cristal'],
    ['fx_4_atmosphere','Atmosfera'], ['fx_5_brightness','Brilho'], ['fx_6_goblins','Duendes'],
    ['fx_7_echoes','Ecos'], ['fx_8_scifi','Ficção científica']
  ]],
  ['Instrumentos tradicionais', [
    ['sitar','Sitar'], ['banjo','Banjo'], ['shamisen','Shamisen'], ['koto','Koto'],
    ['kalimba','Kalimba'], ['bagpipe','Gaita de foles'], ['fiddle','Fiddle'], ['shanai','Shanai']
  ]],
  ['Percussão', [
    ['tinkle_bell','Sininho'], ['agogo','Agogô'], ['steel_drums','Tambores de aço'],
    ['woodblock','Bloco de madeira'], ['taiko_drum','Taiko'], ['melodic_tom','Tom melódico'],
    ['synth_drum','Tambor sintetizado'], ['reverse_cymbal','Prato invertido']
  ]],
  ['Efeitos sonoros', [
    ['guitar_fret_noise','Ruído de trastes'], ['breath_noise','Respiração'], ['seashore','Ondas do mar'],
    ['bird_tweet','Pássaro'], ['telephone_ring','Telefone'], ['helicopter','Helicóptero'],
    ['applause','Aplausos'], ['gunshot','Disparo']
  ]]
];

const instrumentSelector = document.getElementById('instrument');
let program = 1;
for (const [family, instruments] of instrumentFamilies) {
  const group = document.createElement('optgroup');
  group.label = family;
  for (const [name, title] of instruments) group.append(new Option(program++ + ' · ' + title, name));
  instrumentSelector.append(group);
}
instrumentSelector.addEventListener('change', async () => {
  try {
    await soundFont.setInstrument(instrumentSelector.value);
  } catch {
    instrumentSelector.value = soundFont.instrument;
  }
});
