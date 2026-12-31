// Reproductor compartido por todas las prácticas.
// Cada página llama a Reproductor({...}) con sus datos:
//  titulo, sub, nota, id · compas (tiempos por compás) · pulso (cada cuántos tiempos suena el metrónomo)
//  tempo:{min,max,paso,rotulo(v)} · partes:['Trompeta 1',…] · ejercicios:['…'] (opcionales)
//  datos(parte,ejercicio) → {M:{compás:[[tiempo,duración,[midi],[nombre],digitación,articulación,libro,apoyatura]]}, orden:[[compás,rótulo]], sec:[[índice de orden,texto]], inicio, tempo}
//  clave(compás) → alteraciones de la armadura (+sostenidos, −bemoles); se usa en el pentagrama
//  apoyatura (opcional) → [midi,nombre,digitación] de la nota breve que se toca justo antes
//  articulación: s=corta, a=acento, f=caída, g=glissando a la siguiente
function Reproductor(C){
const $=i=>document.getElementById(i),K=C.compas||4,PU=C.pulso||1,rot=C.tempo.rotulo||(v=>v),EJ=C.ejercicios,PA=C.partes;
document.body.innerHTML=`<header><h1></h1><p></p></header>
<section class="stage"><div class="wrap">
<div class="top"><span id="ms">Compás —</span><span id="ps">Listo</span></div>
<div class="main"><div><div class="big" id="nt">—</div><div class="snd" id="sd">Pulsa Reproducir</div></div>
<div class="valves">${[1,2,3].map(i=>`<div class="v" id="v${i}"><div class="cap"></div><div class="tube"></div>${i}</div>`).join('')}</div></div>
<div class="strip" id="st"></div><div class="bar"><i id="pb"></i></div></div></section>
<section class="papel"><div class="hoja"><div id="penta" aria-label="Partitura del compás actual"></div><p>Digitación en azul bajo cada nota: 0 = al aire · 1, 2, 3 = pistones</p></div></section>
<section class="ctl">
<div class="seg" id="partes" role="group" aria-label="Parte" hidden></div>
<div class="row ex" id="exr" hidden><select id="ej" aria-label="Ejercicio"></select><button id="ant">◀ Anterior</button><button id="sig">Siguiente ▶</button></div>
<div class="row"><button class="pri" id="play">▶ Reproducir</button><button id="stop">■ Detener</button></div>
<div class="row"><label>Tempo ${C.tempo.figura||'♩'} <input type="range" id="tempo" min="${C.tempo.min||50}" max="${C.tempo.max||160}" step="${C.tempo.paso||1}"><b id="tv"></b></label>
<label>Empezar en <select id="from"></select></label></div>
<div class="row">
<label id="l-skip"><input type="checkbox" id="skip" checked> Saltar silencios largos</label>
<label><input type="checkbox" id="met"> Metrónomo</label>
<label><input type="checkbox" id="cnt" checked> Cuenta de un compás</label>
<label id="l-sup" hidden><input type="checkbox" id="sup"> Acordes: solo nota superior</label>
<label id="l-otra" hidden><input type="checkbox" id="otra"> Escuchar también la otra trompeta</label>
<label id="l-rep" hidden><input type="checkbox" id="rep"> Repetir</label>
<label id="l-mudo" hidden><input type="checkbox" id="mudo"> Silenciar trompeta (tocas tú)</label>
<label id="l-sube" hidden>Al repetir, subir tempo <select id="sube"><option value="0">No subir</option><option value="2">+2</option><option value="4">+4</option><option value="8">+8</option></select></label>
</div>
<p class="note" id="nota"></p></section>`;
document.querySelector('h1').textContent=C.titulo;document.querySelector('header p').textContent=C.sub;$('nota').textContent=C.nota;
// nombres
const LE=['Do','Re','Mi','Fa','Sol','La','Si'],NA=[0,2,4,5,7,9,11],SI=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
const nom=s=>s.replace(/^(Do|Re|Mi|Fa|Sol|La|Si)(b+|#+)/,(x,l,a)=>l+a.replace(/#/g,'♯').replace(/b/g,'♭'));
function real(midi,n){const r=midi-2,l=LE.indexOf(n.match(/^(Do|Re|Mi|Fa|Sol|La|Si)/)[1]),k=(l+6)%7;let a=((r-NA[k])%12+18)%12-6;
 if(Math.abs(a)>1)return SI[r%12]+(Math.floor(r/12)-1);return LE[k]+(a>0?'♯':a<0?'♭':'')+(Math.floor((r-a)/12)-1)}
// pentagrama del compás que suena
if(self!==top)document.querySelector('header').hidden=true;
const US=K===12?2:4,GR=K===12?6:4,BAR=K*US,CLV=['Cb','Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#'],SOS=[3,0,4,1,5,2,6];
let pgA=-9,pgN=0,NOT=[],MSV=[];
const nVer=()=>$('penta').clientWidth<620?1:2;
function piezas(s,l,nota){const o=[];while(l>0){const g=s%GR,q=GR-g;let d;
  if(g===0){const op=nota?(K===12?[24,12,6,4,3,2,1]:[16,12,8,6,4,3,2,1]):(K===12?[24,12,6,4,2,1]:[16,8,4,2,1]);d=op.find(x=>x<=l&&(nota?(x!==6||K===12||l===6):x<8||s%x===0||(K===12&&x===6)))}
  else if(nota&&K!==12&&g===2&&l===4)d=4;
  else{const m=Math.min(l,q);d=nota?(m===5?4:m):(g%2?1:m>=2?2:1)}
  o.push(d);s+=d;l-=d}return o}
function abcCompas(x){const t0=x[0],m=x[1],cl=D.clave?D.clave(m):0,est={},base=l=>{const i=SOS.indexOf(l);return cl>0&&i<cl?1:cl<0&&i>=7+cl?-1:0};
 const evs=EV.map((e,j)=>({e,a:Math.max(e.t,t0)-t0,b:Math.min(e.t+e.d,EV[j+1]?Math.max(EV[j+1].t,e.t+.01):1e9,t0+K)-t0,ini:e.t>=t0-1e-6,fin:Math.min(e.t+e.d,EV[j+1]?EV[j+1].t:1e9)<=t0+K+1e-6})).filter(v=>v.b-v.a>.02);
 const nota=(e,lig)=>{const una=nm=>{const q=nm.match(/^(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]*)(\d)$/),l=LE.indexOf(q[1]),a=[...q[2]].reduce((c,z)=>c+(z==='♯'?1:-1),0),o=+q[3],k=l+'_'+o,v=k in est?est[k]:base(l);let p='';if(a!==v){p=a===0?'=':a>0?'^'.repeat(a):'_'.repeat(-a);est[k]=a}
   const L='CDEFGAB'[l];return p+(o>4?L.toLowerCase()+"'".repeat(o-5):L+','.repeat(4-o))},ap=e.ap&&!lig?'{/'+una(e.ap.nm)+'}':'',ns=e.nm.map(una).reverse();return ap+( ns.length>1?'['+ns.join('')+']':ns[0])},dig=e=>(e.ap?`(${e.ap.f})`:'')+e.f;
 let out='',w=[],pos=0;const ART={s:'.',a:'!>!'};
 const sil=(s,l)=>piezas(s,l,false).forEach(d=>{out+=(s%GR===0?' ':'')+'z'+d;s+=d});
 const U=v=>Math.round(v*US);
 let i=0;while(i<evs.length){const v=evs[i],ter=Math.abs(v.a*US-U(v.a))>.05||Math.abs(v.b*US-U(v.b))>.05;
  if(ter){const an=Math.abs((v.b-v.a)*1.5-Math.round((v.b-v.a)*1.5))<.05&&Math.abs(v.a%2*1.5-Math.round(v.a%2*1.5))<.05&&(v.b-v.a)>.6?2:1,ws=Math.floor(v.a/an+1e-3)*an,seis=v.b-v.a<.24,N=seis?6:3,sl=an/N;
   if(U(ws)>pos)sil(pos,U(ws)-pos);let k=0,it=[];while(k<N){const q=evs[i],p=ws+k*sl;if(q&&Math.abs(q.a-p)<.05){const n=Math.max(1,Math.round((q.b-q.a)/sl));it.push([q,n]);k+=n;i++}else{it.push([null,1]);k++}}
   out+=(U(ws)%GR===0?' ':'')+(seis?`(6:4:${it.length}`:`(3:2:${it.length}`);it.forEach(([q,n])=>{const d=n*(seis||K===12?1:an===2?4:2);if(!q)out+='z'+d;else{out+=(ART[q.e.a]||'')+nota(q.e,!q.ini)+d+(q.fin?'':'-');NOT.push(q.e);w.push(q.ini?dig(q.e):'*')}});out+=' ';pos=U(ws+an);continue}
  const a=U(v.a),b=U(v.b);if(a>pos)sil(pos,a-pos);let s=a;const ps=piezas(a,b-a,true);
  ps.forEach((d,j)=>{const lig=j>0||!v.ini;out+=(s%GR===0||d>=(K===12?4:4)?' ':'')+(lig?'':ART[v.e.a]||'')+nota(v.e,lig)+d+(j<ps.length-1||!v.fin?'-':'');NOT.push(v.e);w.push(lig?'*':dig(v.e));s+=d});pos=b;i++}
 if(pos===0)out='z'+BAR;else if(pos<BAR)sil(pos,BAR-pos);
 return{abc:`"^c. ${m}"`+out.trim(),w:w.join(' '),cl}}
function penta(b,on){if(!window.ABCJS)return;const n=nVer(),j=Math.max(0,MSV.findIndex((x,i)=>i===MSV.length-1||MSV[i+1][0]>b+1e-6)),pg=Math.floor(j/n);
 if(pg!==pgA||n!==pgN){pgA=pg;pgN=n;NOT=[];const xs=MSV.slice(pg*n,pg*n+n).map(abcCompas),c0=xs[0].cl;
  const cu=xs.map((x,i)=>(i&&x.cl!==xs[i-1].cl?`[K:${CLV[x.cl+7]}] `:'')+x.abc).join(' | ');
  const an=Math.max(300,$('penta').clientWidth-24),es=an>800?1.35:an<450?1:1.2;
  ABCJS.renderAbc('penta',`X:1\nM:${K===12?'12/8':'4/4'}\nL:1/16\nK:${CLV[c0+7]}\n${cu} |\nw: ${xs.map(x=>x.w).join(' ')}\n`,{add_classes:true,staffwidth:an-10,scale:es,paddingtop:4,paddingbottom:4,paddingleft:4,paddingright:4,format:{vocalfont:'Arial 14 bold',annotationfont:'Arial 12'}});
  [...document.querySelectorAll('#penta .abcjs-note')].forEach((g,i)=>{g.dataset.i=i;g.onclick=()=>desde(NOT[i])})}
 document.querySelectorAll('#penta .abcjs-note').forEach((g,i)=>g.classList.toggle('on',!!on&&NOT[i]===on))}
let anc=0;const roP=new ResizeObserver(()=>{if($('penta').clientWidth!==anc){anc=$('penta').clientWidth;pgA=-9;if(D&&!playing)penta(seguir??inicioBeat(),null)}});roP.observe($('penta').parentElement);
// estado
let parte=0,ej=0,D,EV=[],EO=[],MS=[],END=0,ac=null,out=null,timer=0,playing=false,seguir=null,st0=0,startBeat=0,nI=0,nO=0,nC=0,spb=1,uiI=-1;
function build(){
 const own=D.M,oth=$('otra').checked&&PA?C.datos(1-parte,ej).M:null,skip=$('skip').checked;EV=[];EO=[];MS=[];let t=0,car=0,prev=false;
 D.orden.forEach(([m,r],i)=>{const a=own[m]||[],b=oth&&oth[m]||[],all=a.concat(b),vacio=!all.length&&car<=1e-6;
  car=Math.max(0,car-K,...all.map(e=>e[0]+e[1]-K));
  const mk=e=>({t:t+e[0],d:e[1],n:e[2],nm:e[3].map(nom),f:e[4],a:e[5]||'',lib:e[6],ap:e[7]&&{n:e[7][0],nm:nom(e[7][1]),f:e[7][2]},i});
  const salta=vacio&&skip&&prev;MS.push([t,m,r,i,salta]);prev=vacio;if(salta)return;
  a.forEach(e=>EV.push(mk(e)));b.forEach(e=>EO.push(mk(e)));t+=K});
 END=t;MSV=MS.filter(x=>!x[4]);pgA=-9}
function tono(m,t,d,a,vol,sigM){const f=440*2**((m-2-69)/12),o1=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter(),g2=ac.createGain(),os=[o1,o2];
 o1.type='sawtooth';o2.type='square';o1.frequency.value=f;o2.frequency.value=f*1.002;g2.gain.value=.25;fl.type='lowpass';fl.Q.value=2;
 const ac1=a==='a',pk=(ac1?.34:.26)*vol,dur=Math.max(.07,a==='s'?Math.min(d*.5*spb,.25):d*spb*.92),at=Math.min(.03,dur*.3),de=Math.min(.12,dur*.6);
 fl.frequency.setValueAtTime(f*1.5,t);fl.frequency.linearRampToValueAtTime(f*(ac1?9:6),t+.04);fl.frequency.exponentialRampToValueAtTime(f*3.5,t+.25);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+at);g.gain.linearRampToValueAtTime(pk*.75,t+de);g.gain.setValueAtTime(pk*.75,t+Math.max(de,dur-.06));g.gain.linearRampToValueAtTime(0,t+dur);
 if(dur>.6){const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+dur*.6);lf.connect(lg);lg.connect(o1.frequency);lg.connect(o2.frequency);lf.start(t);lf.stop(t+dur+.05)}
 const des=a==='f'?f*.7:a==='g'&&sigM?440*2**((sigM-2-69)/12):0;if(des)os.forEach(o=>{o.frequency.setValueAtTime(f,t+dur*.45);o.frequency.exponentialRampToValueAtTime(des,t+dur)});
 o1.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);g.connect(out);os.forEach(o=>{o.start(t);o.stop(t+dur+.05)})}
function clic(t,ac1){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=ac1?1600:1100;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(out);o.start(t);o.stop(t+.06)}
const b2t=b=>st0+(b-startBeat)*spb,ahora=()=>(ac.currentTime-st0)/spb+startBeat;
function suena(e,vol,sg){const ns=$('sup').checked?e.n.slice(0,1):e.n;const q=e.ap?Math.min(.09,e.d*spb*.3)/spb:0;if(q)tono(e.ap.n,b2t(e.t),q,'',vol);ns.forEach(n=>tono(n,b2t(e.t+q),e.d-q,e.a,vol*(ns.length>1?.6:1),sg&&sg.n[0]))}
function sched(){const h=ac.currentTime+.15;
 while(nI<EV.length&&b2t(EV[nI].t)<h){if(!$('mudo').checked)suena(EV[nI],1,EV[nI+1]);nI++}
 while(nO<EO.length&&b2t(EO[nO].t)<h){suena(EO[nO],.5);nO++}
 while(b2t(nC)<h){if($('met').checked&&nC>=startBeat-1e-6&&nC<END)clic(b2t(nC),nC%K===0);nC+=PU}
 ui();if(ahora()>=END){if($('rep').checked){const T=$('tempo');T.value=+T.value+ +$('sube').value;tv();const b=inicioBeat();callar();seguir=null;arrancar(b,$('cnt').checked);return}if(ahora()>END+K/4)stop()}}
function setV(f){[1,2,3].forEach(i=>$('v'+i).classList.toggle('on',f.includes(i)))}
function pinta(e){$('nt').textContent=e.nm[0];$('sd').textContent=(e.nm.length>1&&!$('sup').checked?'Acorde: '+e.nm.join(' · ')+' — ':'')+'suena '+real(e.n[0],e.nm[0])+(e.lib&&e.lib!==e.f?` · posición alternativa (libro: ${e.lib})`:'')+(e.ap?` · con apoyatura ${e.ap.nm} (${e.ap.f==='0'?'al aire':e.ap.f})`:'')}
function ui(){const b=ahora();if(b<startBeat){$('ps').textContent='Cuenta… '+(Math.floor((b-startBeat+K)/PU)+1);return}
 let c=MS[0];for(const x of MS)if(!x[4]&&x[0]<=b)c=x;$('ms').textContent='Compás '+c[1]+(c[2]?' · '+c[2]:'');$('ps').textContent='Tocando';
 const on=EV.find(e=>e.t<=b&&b<e.t+e.d);if(on){pinta(on);setV(on.f)}else setV('');penta(b,on);
 let k=EV.findIndex(e=>e.t+e.d>b);if(k<0)k=EV.length;if(k!==uiI)strip(k);$('pb').style.width=Math.min(100,b/END*100)+'%'}
function strip(k){uiI=k;const s=$('st');s.replaceChildren(...EV.slice(k,k+10).map(e=>{const b=document.createElement('button'),n=document.createElement('b'),f=document.createElement('span');b.className='chip';b.title='Empezar desde esta nota';n.textContent=e.nm[0];f.textContent=e.f+(e.lib&&e.lib!==e.f?'*':'');b.append(n,f);
 b.onclick=()=>desde(e);return b}))}
function desde(e){if(!e)return;const was=playing;callar();seguir=e.t;strip(EV.indexOf(e));pinta(e);setV(e.f);penta(e.t,e);$('ps').textContent='Desde esta nota';if(was)arrancar(e.t,false)}
function inicioBeat(){const i=+$('from').value,x=MS.find(x=>x[3]>=i&&!x[4])||MS[0];return x[0]}
function arrancar(b,cuenta){ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();out=ac.createGain();out.connect(ac.destination);
 spb=60/+$('tempo').value;startBeat=b;const ci=cuenta?K:0;st0=ac.currentTime+.1+ci*spb;for(let j=0;j<ci;j+=PU)clic(ac.currentTime+.1+j*spb,j===0);
 nI=EV.findIndex(e=>e.t>=b-1e-6);if(nI<0)nI=EV.length;nO=EO.findIndex(e=>e.t>=b-1e-6);if(nO<0)nO=EO.length;nC=Math.ceil(b/PU-1e-6)*PU;
 seguir=null;playing=true;$('play').textContent='❚❚ Pausa';strip(nI);penta(b,null);timer=setInterval(sched,25)}
function callar(){clearInterval(timer);playing=false;if(out){out.gain.value=0;out.disconnect();out=null}$('play').textContent='▶ Reproducir'}
function play(){if(playing){const b=Math.max(startBeat,ahora());callar();seguir=b;$('play').textContent='▶ Seguir';$('ps').textContent='En pausa';return}
 if(seguir!==null)arrancar(seguir,false);else{build();arrancar(inicioBeat(),$('cnt').checked)}}
function stop(){callar();seguir=null;setV('');$('nt').textContent='—';$('sd').textContent='Pulsa Reproducir';$('ps').textContent='Listo';$('pb').style.width='0';build();
 const b=inicioBeat(),i=+$('from').value,x=D.orden[i];$('ms').textContent='Compás '+x[0]+(x[1]?' · '+x[1]:'');strip(Math.max(0,EV.findIndex(e=>e.t>=b-1e-6)));penta(b,null)}
function tv(){$('tv').textContent=rot(+$('tempo').value)}
function carga(tempo){D=C.datos(parte,ej);if(tempo)$('tempo').value=D.tempo;tv();
 const f=$('from');f.replaceChildren();const g=(l,xs)=>{const o=document.createElement('optgroup');o.label=l;xs.forEach(([v,t])=>o.append(new Option(t,v)));f.append(o)};
 g('Secciones',D.sec);if(D.orden.length>4)g('Todos los compases',D.orden.map(([m,r],i)=>[i,'Compás '+m+(r?' · '+r:'')]));f.value=D.inicio??D.sec[0][0];
 $('l-sup').hidden=!Object.values(D.M).some(x=>x.some(e=>e[2].length>1));
 if(PA)[...$('partes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===parte));if(EJ)$('ej').value=ej;
 stop()}
// controles
if(PA){$('partes').hidden=false;$('l-otra').hidden=!C.otra;PA.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{const v=$('from').selectedIndex;callar();parte=i;carga(false);$('from').selectedIndex=v;stop();guarda()};$('partes').append(b)})}
if(EJ){$('exr').hidden=false;['l-rep','l-mudo','l-sube'].forEach(i=>$(i).hidden=false);$('l-skip').hidden=true;$('met').checked=true;
 EJ.forEach((t,i)=>$('ej').append(new Option(t,i)));const ir=i=>{callar();ej=(i+EJ.length)%EJ.length;carga(true);guarda()};$('ej').onchange=e=>ir(+e.target.value);$('ant').onclick=()=>ir(ej-1);$('sig').onclick=()=>ir(ej+1)}
$('play').onclick=play;$('stop').onclick=stop;
$('tempo').oninput=()=>{tv();if(playing){const b=ahora();if(b>=startBeat){startBeat=b;st0=ac.currentTime}else st0=ac.currentTime+(startBeat-b)*60/+$('tempo').value;spb=60/+$('tempo').value}guarda()};
$('from').onchange=()=>{const w=playing;stop();if(w)play()};
['skip','otra'].forEach(i=>$(i).onchange=()=>{stop();guarda()});['met','cnt','sup','rep','mudo','sube'].forEach(i=>$(i).onchange=guarda);
// recuerda los ajustes en este dispositivo
const CL='practica-'+C.id,OP=['skip','met','cnt','sup','otra','rep','mudo'];
function guarda(){try{localStorage.setItem(CL,JSON.stringify({parte,ej,t:$('tempo').value,s:$('sube').value,o:OP.map(i=>$(i).checked)}))}catch(e){}}
let G=null;try{G=JSON.parse(localStorage.getItem(CL))}catch(e){}
if(G){parte=PA&&PA[G.parte]?G.parte:0;ej=EJ&&EJ[G.ej]?G.ej:0;OP.forEach((i,j)=>$(i).checked=!!G.o[j]);$('sube').value=G.s}
carga(true);if(G){$('tempo').value=G.t;tv()}
}
