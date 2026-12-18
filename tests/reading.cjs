const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {app} = require('./challenges.cjs');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const {run,get} = app(false);
run(read('trechos-musicais/banco.js'));
run(`
  document.body={classList:{toggle(){}}};
  document.getElementById('lesson').hidden=true;
  document.getElementById('paper').clientWidth=740;
  document.getElementById('day').add=()=>{};
  document.getElementById('tempoP').validity={valid:true};
  document.getElementById('tempoSliderP').value='120';
  document.getElementById('instrument').selectedOptions=[{textContent:'1 · Piano de cauda'}];
  window.addEventListener=(event,fn)=>{window[event]=fn};
  window.print=()=>window.beforeprint();
  for(const id of ['readP','freeP','runnerP'])document.getElementById(id).setAttribute=()=>{};
  class Option {}
  soundFont.ready=async()=>{};
`);
run(read('reading.js'));
const initial=get('code').value;
const answers=get('answerP');
const input=value=>{answers.value=value;answers.dispatchEvent({type:'input'})};
get('readP').onclick();
assert.equal(get('main').hidden,true);
assert.equal(get('firstPitch').textContent,'Mi4');
assert.equal(get('prevP').disabled,true);
get('exportP').onclick();
assert.match(get('answerPrintP').textContent,/Nenhum intervalo/);
assert.equal(get('studentPrintP').textContent,'');
get('tempoP').value='60';
get('tempoP').dispatchEvent({type:'input'});
assert.equal(get('tempoSliderP').value,'60');
get('studentP').value='Ana & João';
input('1j a3m');
assert.equal(get('barP').value,1);
get('exportP').onclick();
assert.equal(get('studentPrintP').textContent,'Aluno: Ana & João');
assert.equal(get('answerPrintP').textContent,'1j a3m');
assert.match(get('progressPrintP').textContent,/1 de 12/);
assert.match(get('settingsPrintP').textContent,/Mi4.*60 BPM.*Piano/);
assert.equal(get('tempo').value,'108');
get('tempoSliderP').value='90';
get('tempoSliderP').dispatchEvent({type:'input'});
assert.equal(get('tempoP').value,'90');
input('1j a2ma ');
assert.equal(get('barP').value,1);
assert.equal(get('noticeP').className,'bad');
assert.equal(answers.value.slice(answers.selectionStart,answers.selectionEnd),'a2ma ');
get('exportP').onclick();
assert.equal(get('answerPrintP').textContent,answers.value);
assert.equal(get('noticeP').className,'bad');
input('u A3ME ');
assert.equal(get('barP').value,2);
get('freeP').onclick();
assert.equal(get('code').value,initial);
get('readP').onclick();
assert.equal(get('barP').value,2);
get('resetP').onclick();
assert.equal(answers.value,'');
const bank=JSON.parse(run('JSON.stringify(readingBank)'));
assert.equal(bank.length,210);
function timeline(id,last,bpm){
  const i=bank.findIndex(b=>b.id===id);
  return JSON.parse(run(`JSON.stringify(readingTimeline(
    readingBank[${i}].points.map(p=>({tie:p[5]})),readingBank[${i}].rhythm,
    ${last??bank[i].points.length-1},${bpm}))`));
}
const first=timeline('A1',2);
assert.deepEqual(first.events.map(e=>[e.at,e.duration]),[[0,.5],[.5,.5],[1,1]]);
assert.equal(first.seconds,2);
assert.equal(timeline('A1',2,60).seconds,4);
const changed=run(`const liveTest=readingTimeline(readingPositions(readingBank[0]),readingBank[0].rhythm,2);
 changeReadingTempo(liveTest,1,60);liveTest`);
assert.equal(changed.seconds,3.5);
assert.equal(changed.events[0].duration,.5);
assert.equal(changed.events[1].at,.5);
assert.equal(changed.events[2].at,1.5);
assert.equal(changed.positions[2].at,1.5);
assert.equal(changed.events[2].duration,2);
assert.equal(timeline('A1').seconds,8);
assert.equal(timeline('C5').events[12].at,4); // Pausa de um compasso inteiro.
assert.equal(timeline('A13').events[3].duration,1); // Ligadura entre compassos.
assert.equal(timeline('A13').seconds,8); // Inclui pausa final.
assert.equal(timeline('B40').events[2].duration,1/6); // Tercina.
assert.equal(timeline('A31').events[2].duration,1/6); // Contratempo de swing.
assert.equal(timeline('A65').events[0].at,.25); // Pausa de colcheia inicial.
assert.equal(timeline('B50').events[0].midi,62); // Ornamento.
assert.equal(timeline('B50').events[2].at,.5);
let total=0;
for(const [i,{id,points}] of bank.entries()){
  assert.equal(id,'ABC'[Math.floor(i/70)]+(i%70+1));
  assert.equal(get('series').value+get('day').value,id);
  assert.equal(get('barP').value,0);
  assert(get('paper').innerHTML.includes('partituras/'+id+'.png'));
  const img=fs.readFileSync(path.join(__dirname,'../trechos-musicais/partituras',id+'.png'));
  assert.equal(img.toString('ascii',1,4),'PNG');
  const tokens=run(`(()=>{
    const notes=readingBank[${i}].points.filter(p=>!p[5]).map(([,,,d,alt])=>{
      const n={letter:d%7,octave:Math.floor(d/7),alt};
      return {...n,midi:midi(n)};
    });
    return notes.slice(1).map((note,j)=>{
      const code=intervalBetween(notes[j],note);
      if(code==='1j')return code;
      const [,direction,n,quality]=code.match(/^([ad])(\\d+)([a-z]+)$/);
      const tested=transpose(notes[j],direction,+n,quality);
      if(tested.midi!==note.midi||tested.alt!==note.alt||tested.letter!==note.letter)throw Error(code);
      return code;
    });
  })()`);
  const layout=run(`readingPositions(readingBank[${i}])`);
  for(const [j,p] of points.entries()){
    const note=layout[j], previous=layout[j-1];
    assert(note.runnerY-15>=-5,id+' tartaruga dentro da imagem');
    assert(note.runnerY+1.3<p[7],id+' indicação acima da notação');
    assert(note.runnerY<note.y-p[6]*.443,id+' haste descoberta');
    if(previous && previous.row===note.row && Math.abs(previous.y-note.y)>1){
      assert((note.runnerY-previous.runnerY)*(note.y-previous.y)>0,id+' movimento acompanha a direção da nota');
    }
    if(p[5])assert.deepEqual(p.slice(3,5),points[j-1].slice(3,5),id);
    if(j && p[0]===points[j-1][0])assert(p[1]>points[j-1][1],id);
  }
  const {events,positions,seconds}=timeline(id);
  const slow=timeline(id,undefined,60);
  assert.equal(slow.seconds,seconds*2);
  for(const [j,e] of events.entries()){
    assert.equal(slow.events[j].at,e.at*2);
    assert.equal(slow.events[j].duration,e.duration*2);
  }
  assert.equal(positions.length,points.length);
  assert.equal(events.length,tokens.length+1+bank[i].rhythm.events.reduce((n,e)=>n+e.length-2,0));
  for(const [j,e] of events.entries()){
    assert(e.duration>0 && e.at>=0,id);
    assert(e.at+e.duration<=(events[j+1]?.at??seconds)+1e-8,id);
  }
  total+=tokens.length;
  input(tokens.join(' ')+' ');
  assert.equal(get('barP').value,tokens.length);
  assert.match(get('noticeP').textContent,/completou/);
  get('exportP').onclick();
  assert.equal(get('excerptPrintP').textContent,id);
  assert.equal(get('answerPrintP').textContent,answers.value);
  assert.equal(get('barP').value,tokens.length);
  if(i<209)get('nextP').onclick();
}
assert.equal(get('nextP').disabled,true);
assert.match(get('noticeP').textContent,/Fim da coleção/);
console.log('OK 210 pílulas, '+total+' intervalos, durações, grafia, posição da tartaruga, ligaduras, ordem, correção e alternância de modos.');
