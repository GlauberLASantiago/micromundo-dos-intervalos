const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html = read('index.html');
const source = read('soundfont.js');
const catalog = [...read('instruments.js').matchAll(/\['([a-z0-9_]+)','/g)].map(m=>m[1]);
assert.equal(new Set(catalog).size,128);
assert.equal(catalog[73],'flute');
assert.doesNotMatch(html + source,/createOscillator/);

function param() {
  return {events:[],
    setValueAtTime(...args){this.events.push(['set',...args])},
    setTargetAtTime(...args){this.events.push(['target',...args])},
    linearRampToValueAtTime(...args){this.events.push(['ramp',...args])},
    cancelAndHoldAtTime(...args){this.events.push(['hold',...args])}};
}
const node = () => ({outputs:[],connect(n){this.outputs.push(n)},disconnect(){this.disconnected=true}});
const voices=[], requests=[], decoded=[];
const ctx = {
  state:'suspended',currentTime:10,sampleRate:8000,destination:{},
  async resume(){this.state='running'},
  createBufferSource(){
    const source={...node(),playbackRate:{},start(t){this.startTime=t},stop(t){this.stopTime=t}};
    voices.push(source);
    return source;
  },
  createGain(){return {...node(),gain:param()}},
  createBuffer(channels,length){return {length,numberOfChannels:channels,getChannelData:()=>new Float32Array(length)}},
  createConvolver: node,
  decodeAudioData(data,ok,fail){
    const code=new Uint8Array(data)[0];
    decoded.push(code);
    if(code===0)fail(new Error('mp3'));
    else ok({code,duration:3,length:24000,sampleRate:8000,getChannelData:()=>new Float32Array(24000)});
  }
};
let finishFlute;
async function fetch(url) {
  requests.push(url);
  if(url.endsWith('/bad-mp3.js'))return {ok:false,status:404};
  if(url.endsWith('/flute-mp3.js'))await new Promise(resolve=>finishFlute=resolve);
  const notes={'C4':'PA==','Db4':'PQ==','D4':'Pg==','B5':'AA=='};
  const entries=Object.entries(notes).map(([key,v])=>'"'+key+'": "data:audio/mp3;base64,'+v+'",');
  return {ok:true,text:async()=>'MIDI.Soundfont.test = {\n'+entries.join('\n')+'\n}; throw Error("never execute");'};
}
const env=vm.createContext({ctx,fetch,atob,setTimeout,clearTimeout,AbortController,document:{getElementById:()=>({})}});
const run=code=>vm.runInContext(code,env);
run(source);
run('let audio=ctx;const tempo=()=>120;'+html.slice(html.indexOf('let reverbLevel'),html.indexOf('// Sinal acústico')));
const engine=run('soundFont');
(async()=>{
  assert.equal(requests.length,0);
  await engine.preloadNotes([60,60,61,62]);
  assert.equal(ctx.state,'running');
  assert.deepEqual(decoded,[60,61,62]);
  assert.equal(requests.length,1);
  assert.equal(requests[0],'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/acoustic_grand_piano-mp3.js');
  engine.setVolume(.6);
  const [first,second]=await Promise.all([engine.playNote(60,1),engine.playNote(61,.5,.4)]);
  assert.equal(engine.voices.size,2);
  assert.equal(first.source.startTime,10);
  assert.equal(first.source.stopTime,11);
  assert.equal(first.gain.gain.events[1][1],.6);
  assert.equal(second.gain.gain.events[1][1],.4);
  assert.equal(first.gain.gain.events.at(-1)[1],0);
  assert.equal(first.gain.outputs[0],second.gain.outputs[0]);
  const chain=run('getReverbChain(ctx)');
  assert.equal(first.gain.outputs[0],chain.input);
  assert.equal(chain.convolver.buffer.length,16000);
  assert.equal(chain.dry.outputs[0],ctx.destination);
  assert.equal(chain.wet.outputs[0],ctx.destination);
  run('setReverbLevel(100)');
  assert.equal(chain.wet.gain.events.at(-1)[1],.5);
  run('setReverbLevel(0)');
  assert.equal(chain.dry.gain.events.at(-1)[1],1);
  assert.equal(chain.wet.gain.events.at(-1)[1],0);
  engine.stopNote(first);
  assert.equal(engine.voices.size,1);
  first.source.onended();
  assert(first.source.disconnected && first.gain.disconnected);
  engine.stopAll();
  assert.equal(engine.voices.size,0);
  assert.equal(decoded.length,3);
  const pending=engine.playNote(62,1);
  engine.stopAll();
  assert.equal(await pending,undefined);
  const flute=engine.setInstrument('flute');
  await engine.setInstrument('violin');
  finishFlute();
  assert.equal(await flute,false);
  assert.equal(engine.instrument,'violin');
  assert.equal(decoded.length,3);
  await Promise.all([engine.ensureNote(60),engine.ensureNote(60)]);
  assert.equal(decoded.length,4);
  assert.equal((await engine.ensureNote(48)).rate,.5);
  await engine.setInstrument('acoustic_grand_piano');
  await run('tone(60,2,false)');
  assert.equal(voices.at(-1).stopTime,11);
  const scheduled=await engine.playNote(60,4.25,.6,{when:10.25});
  assert.equal(scheduled.source.startTime,10.25);
  assert.equal(scheduled.source.stopTime,14.5);
  assert.equal(scheduled.source.loop,true);
  assert(scheduled.source.loopStart<scheduled.source.loopEnd);
  engine.stopAll();
  assert.equal(decoded.length,4);
  for(let i=0;i<2;i++){
    await assert.rejects(engine.setInstrument('bad'),/404/);
    await assert.rejects(engine.ensureNote(83),/mp3/);
  }
  assert.equal(engine.instrument,'acoustic_grand_piano');
  assert.equal(requests.length,5);
  assert.equal(decoded.length,6);
  console.log('OK FluidR3_GM, catálogo, cache, polifonia, duração, reverberação, troca de timbre, cancelamento e falhas.');
})().catch(error=>{console.error(error);process.exitCode=1});
