// O áudio tem um ataque por nota, mas o desenho também inclui cada continuação
// ligada. As pausas já estão nos inícios absolutos extraídos do MusicXML.
function readingTimeline(points, rhythm, last, bpm=rhythm.bpm) {
 const unit = 60 / bpm / 24;
 const events = [], positions = [];
 for(let i=0;i<=last;i++){
  const [start, duration, ...graces] = rhythm.events[i];
  const at = start * unit, length = duration * unit;
  positions.push({at, length});
  if(points[i].tie){
   events.at(-1).duration += length;
   continue;
  }
  // As pequenas notas não têm duração própria no XML. Elas ocupam no
  // máximo um terço da figura seguinte, sem atrasar o resto do compasso.
  const graceLength = graces.length ? Math.min(.055*rhythm.bpm/bpm,length/3/graces.length) : 0;
  graces.forEach((midi,j)=>events.push({midi,at:at+j*graceLength,duration:graceLength}));
  const delay = graceLength*graces.length;
  events.push({midi:points[i].midi,at:at+delay,duration:length-delay});
 }
 const [start, duration] = rhythm.events[last];
 const end = last===points.length-1 ? rhythm.total : start + duration;
 return {events,positions,seconds:end*unit,bpm};
}

// Os ataques já enviados à Web Audio API mantêm seu horário. A mudança
// passa a valer no primeiro ataque ainda livre, para o som e para a tartaruga.
function changeReadingTempo(timeline, next, bpm) {
 const {events,positions}=timeline;
 if(bpm===timeline.bpm || next>=events.length)return;
 const anchor=events[next].at, ratio=timeline.bpm/bpm;
 const scale=time=>anchor+(time-anchor)*ratio;
 for(let i=next;i<events.length;i++){
  events[i].at=scale(events[i].at);
  events[i].duration*=ratio;
 }
 for(const p of positions){
  const end=p.at+p.length;
  if(p.at>=anchor)p.at=scale(p.at);
  if(end>anchor)p.length=scale(end)-p.at;
 }
 timeline.seconds=scale(timeline.seconds);
 timeline.bpm=bpm;
}

// A edição das Pílulas tem 4,43 unidades do SVG por espaço do pentagrama.
// O ponteiro acompanha a cabeça da nota sem cobrir a haste ou a quiáltera.
function readingPositions(score) {
 const space=4.43;
 const points=score.points.map(([row,x,y,d,alt,tie,stem,top])=>{
  const note={row,x,y:y+19*(row+1),letter:d%7,octave:Math.floor(d/7),alt,tie};
  note.midi=midi(note);
  const tip=note.y-Math.max(1.65,stem/10)*space;
  note.runnerY=Math.min(tip-.5*space,top-1.7);
  return note;
 });
 // Hastes em sentidos opostos ou unidas por uma barra podem esconder a
 // direção da melodia. Preserve parte do desnível mesmo nesses casos.
 function followPitch(p,q){
  if(p.row!==q.row || p.y>q.y)return;
  const rise=Math.min(space,(q.y-p.y)*.65);
  p.runnerY=Math.min(p.runnerY,q.runnerY-rise);
 }
 for(let i=1;i<points.length;i++)followPitch(points[i],points[i-1]);
 for(let i=points.length-2;i>=0;i--)followPitch(points[i],points[i+1]);
 return points;
}

(() => {
const bank = readingBank, days = bank.length / 3;
const el=id=>document.getElementById(id), field=el('answerP'), paper=el('paper'), series=el('series'),day=el('day');
const free=document.querySelector('main'), lesson=el('lesson'), play=el('playP');
const tempoField=el('tempoP'), tempoSlider=el('tempoSliderP');
function readingTempo(){
 return Number(tempoSlider.value)||120;
}
tempoSlider.addEventListener('input',()=>{tempoField.value=tempoSlider.value});
tempoField.addEventListener('input',()=>{
 if(tempoField.value && tempoField.validity.valid)tempoSlider.value=tempoField.value;
});
tempoField.addEventListener('change',()=>{
 if(tempoField.value)tempoSlider.value=String(Math.round(Number(tempoField.value)));
 tempoField.value=tempoSlider.value;
});
let index=0,points,starts,expected,done=0,frame=0,replaying=false,shown=0,walkId=0;
let timer;
for(let d=1;d<=days;d++)day.add(new Option('Dia '+d,d));
function message(s,bad=false){el('noticeP').className=bad?'bad':'';el('noticeP').textContent=s}
function sound(i){
 const {events}=bank[index].rhythm;
 let ticks=events[i][1];
 for(let j=i+1;points[j]?.tie;j++)ticks+=events[j][1];
 tone(points[i].midi,ticks*tempo()/(24*readingTempo()),false)
}
function halt(silence=true){
 walkId++;
 if(timer!==undefined){clearTimeout(timer);timer=undefined}
 if(silence){soundFont.stopAll();audioMessage('')}
 cancelAnimationFrame(frame);replaying=false;play.textContent='Tocar meu percurso';
}
// Uma ligadura prolonga a mesma nota. Só o próximo ataque exige um comando.
function endOf(k){return (starts[k+1]??points.length)-1}
function follow(p){
 const w=paper.querySelector('svg').clientWidth,x=w*p.x/239;
 if(x<paper.scrollLeft+30||x>paper.scrollLeft+paper.clientWidth-110)paper.scrollLeft=Math.max(0,x-paper.clientWidth*.35)
}
function paint(i,t=0){
 const p=points[i],q=points[i+1]||p;
 const x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;
 let path='',dots='';
 for(let k=0;k<=i;k++){
  let a=points[k];
  path+=(k&&points[k-1].row===a.row?'L':'M')+a.x+' '+a.y;
  dots+='<circle cx="'+a.x+'" cy="'+a.y+'" r="1.55" fill="#c44e00" stroke="white" stroke-width=".5"/>'
 }
 if(t)path+='L'+x+' '+y;
 const ty=p.runnerY+(q.runnerY-p.runnerY)*t;
 el('trailP').innerHTML=`<g fill="none" stroke-dasharray="1.7 2.1" stroke-linecap="round"><path d="${path}" stroke="#fff8de" stroke-width="2.2"/><path d="${path}" stroke="#cc5700" stroke-width="1.2"/></g>${dots}
 <path d="M${x} ${ty}V${y-4}" stroke="#db6400" stroke-width=".65" stroke-dasharray="1 1.3"/>
 <path d="M${x-1.7} ${ty-1}h3.4l-1.7 2.3Z" fill="#db6400" stroke="white" stroke-width=".25"/>
 <circle cx="${x}" cy="${y}" r="3.9" fill="#f5d547" fill-opacity=".28" stroke="#e8871e" stroke-width="1"/>
 <circle cx="${x}" cy="${y}" r="1.55" stroke="white" stroke-width=".45" fill="#c44e00"/>`;
 el('runnerP').setAttribute('transform','translate('+(x+7.5)+' '+(ty-15)+') scale(-1 1)');
 if(shown!==i){shown=i;follow(p)}
}
function position(){
 const total=expected.length;
 el('progressP').textContent=done+' de '+total+' intervalos identificados';
 el('barP').max=total;el('barP').value=done;
 message(done===total?'Você completou a pílula '+bank[index].id+'! '+(index===bank.length-1?'Fim da coleção.':'Use Próxima para continuar.'):
 (done?'Você chegou a ':'Comece em ')+name(points[starts[done]])+'. Qual é o intervalo até a próxima nota?')
}
async function replay(){
 const id=walkId;
 const last=endOf(done);
 const timeline=readingTimeline(points,bank[index].rhythm,last,readingTempo());
 const {events,positions}=timeline;
 replaying=true;
 play.textContent='Parar';
 const ready=await prepareSound(events.map(e=>e.midi));
 if(id!==walkId)return;
 if(!ready){halt(false);return}
 const ctx=audioContext(), origin=ctx.currentTime+.08;
 let next=0, current=0;
 // Agenda os ataques no relógio do áudio. A janela curta permite mudar o
 // instrumento durante o percurso sem depender da frequência da animação.
 function schedule(){
  if(id!==walkId)return;
  changeReadingTempo(timeline,next,readingTempo());
  const horizon=ctx.currentTime+.35;
  while(next<events.length && origin+events[next].at<=horizon){
   const {midi,at,duration}=events[next++];
   soundFont.playNote(midi,duration,soundFont.volume,{live:true,when:origin+at}).catch(()=>{
    if(id===walkId){halt();paint(last);soundFailure()}
   });
  }
  if(next<events.length)timer=setTimeout(schedule,50)
 }
 function animate(){
  if(id!==walkId)return;
  const time=ctx.currentTime-origin;
  if(time>=timeline.seconds){paint(last);halt(false);return}
  while(current<last && positions[current+1].at<=time)current++;
  const p=positions[current], q=positions[current+1];
  let fraction=0;
  if(q && points[current].row===points[current+1].row && !reducedMotion){
   // Espere na nota durante sua sustentação e atravesse o espaço até o próximo ataque.
   const travel=Math.min(.28,p.length,q.at-p.at);
   fraction=Math.max(0,1-(q.at-time)/travel);
  }
  paint(current,fraction);
  frame=requestAnimationFrame(animate);
 }
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 follow(points[0]);
 schedule();
 animate()
}
function walk(from,to){
 // O retorno visual durante a digitação independe do carregamento do instrumento.
 soundFont.ready().catch(soundFailure);
 let i=from,at=performance.now();
 paint(i);follow(points[i]);
 function tick(now){
  if(i>=to){halt(false);return}
  let p=points[i],q=points[i+1],duration=Math.max(85,Math.min(335,800/(to-from)));
  const u=Math.max(0,Math.min(1,(now-at)/duration));
  if(u>=1){
   paint(++i);at=now;
   if(!q.tie && i===starts[done])sound(i);
   if(i>=to){halt(false);return}
  }else if(q.row===p.row&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)paint(i,u);
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function reset(){
 halt();field.value='';done=0;paper.scrollLeft=0;shown=0;
 paint(endOf(0));position()
}
function choose(i){
 index=Math.max(0,Math.min(bank.length-1,i));
 const b=bank[index];series.value=b.id[0];day.value=b.id.slice(1);
 el('prevP').disabled=!index;el('nextP').disabled=index===bank.length-1;
 el('excerpt').textContent='Dia '+day.value+' · Exercício '+series.value+' · '+(index+1)+'/'+bank.length;
 points=readingPositions(b);
 starts=points.map((p,k)=>p.tie?null:k).filter(k=>k!==null);
 expected=starts.slice(1).map((k,j)=>intervalBetween(points[starts[j]],points[k]));
 el('firstPitch').textContent=name(points[0]);
 paper.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -5 239 ${b.h+43}" role="img" aria-label="Pílula ${b.id} em clave de sol">
 <image href="trechos-musicais/partituras/${b.id}.png" width="239" height="${b.h+38}"/>
 <g id="trailP"></g><image id="runnerP" width="15" height="15" href="tartaruga.png"/></svg>`;
 paper.querySelector('image').addEventListener('error',()=>{
  if(bank[index]===b)message('A imagem da partitura não carregou. Reabra a página com a pasta trechos-musicais disponível.',true);
 });
 reset()
}
function check(){
 const raw=field.value, tokens=[...raw.matchAll(/\S+(?=\s)/g)],old=done;
 let k=0;
 while(k<tokens.length&&k<expected.length&&normalizeToken(tokens[k][0].toLowerCase())===expected[k])k++;
 done=k;
 if(k!==old||replaying||k<tokens.length){
  halt();position();
  if(k>old)walk(endOf(old),endOf(k));else paint(endOf(k))
 }else if(el('noticeP').className==='bad')position();
 if(k<tokens.length){
  const bad=tokens[k];
  field.setSelectionRange(bad.index,bad.index+bad[0].length+1);
  message(k===expected.length?'O trecho já terminou. Retire o código extra.':'Confira o intervalo '+(k+1)+'. O código “'+bad[0]+'” não leva à próxima nota. Digite outro no lugar dele.',true);
  errorSound()
 }
}
field.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();field.setRangeText(' ',field.selectionStart,field.selectionEnd,'end');check()}
});
field.addEventListener('input',check);
el('listenP').onclick=()=>{halt();paint(endOf(done));sound(0)};
el('resetP').onclick=()=>{reset();field.focus()};
function prepareReadingPrint(){
 if(lesson.hidden || !points)return;
 // Imprima o percurso identificado inteiro, mesmo se a animação estiver em curso.
 halt();
 paint(endOf(done));
 const student=el('studentP').value.trim();
 const instrument=el('instrument').selectedOptions[0]?.textContent.replace(/^\d+ · /,'') || '';
 el('excerptPrintP').textContent=bank[index].id;
 el('datePrintP').textContent=new Intl.DateTimeFormat('pt-BR',{
  dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'
 }).format(new Date());
 el('studentPrintP').textContent=student?'Aluno: '+student:'';
 el('settingsPrintP').textContent='Nota inicial: '+el('firstPitch').textContent+
   ' · Andamento: '+readingTempo()+' BPM · Instrumento: '+instrument;
 el('progressPrintP').textContent=el('progressP').textContent;
 el('answerPrintP').textContent=field.value.trim() ? field.value : 'Nenhum intervalo digitado.';
}
window.addEventListener('beforeprint',prepareReadingPrint);
el('exportP').onclick=()=>window.print();
play.onclick=()=>{
 const wasPlaying=replaying;
 halt();
 if(wasPlaying)paint(endOf(done));else replay()
};
el('prevP').onclick=()=>choose(index-1);
el('nextP').onclick=()=>choose(index+1);
series.onchange=()=>choose('ABC'.indexOf(series.value)*days);
day.onchange=()=>choose('ABC'.indexOf(series.value)*days+Number(day.value)-1);
function mode(read){
 if(read===!lesson.hidden)return;
 halt();if(read)stop();
 free.hidden=read;lesson.hidden=!read;document.body.classList.toggle('reading',read);
 for(let [id,on] of [['readP',read],['freeP',!read]]){
  el(id).className=on?'soft':'neutral';el(id).setAttribute('aria-pressed',String(on))
 }
 if(read){if(!points)choose(0);else paint(endOf(done))}else draw()
}
el('freeP').onclick=()=>mode(false);el('readP').onclick=()=>mode(true);
})();
