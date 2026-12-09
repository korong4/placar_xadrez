const KEY='ifestival-xadrez-tardio-v1',$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toFixed(1).replace('.',',');
const blank=()=>({name:'IFestival Esportivo — Torneio de Xadrez',time:'10 minutos + 2 segundos por lance',rounds:6,credit:0,players:[],started:false,rl:[],uid:1});
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.players)&&Array.isArray(d.rl))return{...blank(),...d}}catch(e){}return blank()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),vr=null,rr=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const nm=id=>esc((S.players.find(p=>p.id===id)||{name:'?'}).name);
const pad=i=>String(i+1).padStart(2,'0');
const done=()=>S.started&&S.rl.length>=S.rounds&&S.rl.every(r=>r.pairs.every(m=>m.res));
const played=(x,y)=>S.rl.some(r=>r.pairs.some(m=>(m.w===x&&m.b===y)||(m.w===y&&m.b===x)));
const rl=r=>({'1-0':'1 - 0','0-1':'0 - 1','1/2':'½ - ½'}[r]||'Aguardando');

function stats(k){const P={},R=S.rl.slice(0,k==null?S.rl.length:k);
 S.players.forEach(p=>P[p.id]={...p,pts:(S.credit||0)*Math.min(p.join||0,R.length),w:0,d:0,l:0,bye:0,col:[],o:[],h:{},bh:0,sb:0,dir:0});
 R.forEach(r=>{r.pairs.forEach(m=>{if(!m.res)return;const a=P[m.w],b=P[m.b],s=m.res==='1-0'?1:m.res==='0-1'?0:.5;
  a.pts+=s;b.pts+=1-s;s===1?(a.w++,b.l++):s===0?(a.l++,b.w++):(a.d++,b.d++);
  a.col.push('W');b.col.push('B');a.o.push([b.id,s]);b.o.push([a.id,1-s]);a.h[b.id]=(a.h[b.id]||0)+s;b.h[a.id]=(b.h[a.id]||0)+1-s});
  if(r.bye!=null){const p=P[r.bye];p.pts++;p.w++;p.bye++}});
 const L=Object.values(P);
 L.forEach(p=>{p.o.forEach(([id,s])=>{p.bh+=P[id].pts;p.sb+=s*P[id].pts});L.forEach(q=>{if(q!==p&&q.pts===p.pts)p.dir+=p.h[q.id]||0})});
 L.sort((a,b)=>b.pts-a.pts||b.dir-a.dir||b.bh-a.bh||b.sb-a.sb||(b.rating||0)-(a.rating||0)||a.name.localeCompare(b.name));
 return{list:L,map:P}}

function pairRound(){
 if(!S.rl.length){const a=shuffle([...S.players]);let bye=null;if(a.length%2)bye=a.pop().id;
  const pairs=[];for(let i=0;i<a.length;i+=2)pairs.push({w:a[i].id,b:a[i+1].id,res:null});return{pairs,bye}}
 const a=stats().list,n=a.length,N=n%2?n+1:n;
 const pen=(p,c)=>{const z=p.col.length,l=p.col[z-1],l2=p.col[z-2],d=p.col.filter(x=>x==='W').length-p.col.filter(x=>x==='B').length;let k=0;
  if(c==='W'?d+1>=2:d-1<=-2)k+=8;if(l===c)k+=2;if(l===c&&l2===c)k+=300;return k};
 const pc=(x,y)=>{const c1=pen(x,'W')+pen(y,'B'),c2=pen(y,'W')+pen(x,'B');
  return c1<c2||(c1===c2&&x.col[x.col.length-1]!=='W')?[x,y,c1]:[y,x,c2]};
 const cost=(i,j)=>{if(j>=n)return a[i].bye?1e6:30*a[i].pts+(n-i)*.1;
  const x=a[i],y=a[j],d=x.pts-y.pts;return(played(x.id,y.id)?1e7:0)+d*d*10+pc(x,y)[2]};
 const M=a.map((_,i)=>Array.from({length:N},(_,j)=>j>i?cost(i,j):0));
 const cands=[],rec=(m,acc,c)=>{if(!m){cands.push([c,acc]);return}let i=0;while(!((m>>i)&1))i++;
  for(let j=i+1;j<N;j++)if((m>>j)&1)rec(m&~(1<<i)&~(1<<j),acc.concat([[i,j]]),c+M[i][j])};
 rec((1<<N)-1,[],0);cands.sort((x,y)=>x[0]-y[0]);
 const rem=S.rounds-S.rl.length-1;let steps=0;
 const adj0=a.map((x,i)=>a.reduce((m,y,j)=>m|(i!==j&&!played(x.id,y.id)?1<<j:0),0));
 const bye0=a.reduce((m,x,i)=>m|(x.bye?1<<i:0),0);
 const feas=(adj,byed,k)=>{if(k<=0||steps>2e6)return true;
  const mt=(m,ed,bt)=>{if(++steps>2e6)return true;
   if(!m){const na=adj.slice();ed.forEach(([i,j])=>{na[i]&=~(1<<j);na[j]&=~(1<<i)});return feas(na,byed|bt,k-1)}
   let i=0;while(!((m>>i)&1))i++;const m2=m&~(1<<i);
   if(n%2&&!bt&&!((byed>>i)&1)&&mt(m2,ed,1<<i))return true;
   for(let j=i+1;j<n;j++)if(((m2>>j)&1)&&((adj[i]>>j)&1)&&mt(m2&~(1<<j),ed.concat([[i,j]]),bt))return true;
   return false};
  return mt((1<<n)-1,[],0)};
 let pick=cands[0];
 for(const cd of cands){if(cd[0]>=1e7)break;const adj=adj0.slice();let bb=bye0;
  cd[1].forEach(([i,j])=>{if(j>=n)bb|=1<<i;else{adj[i]&=~(1<<j);adj[j]&=~(1<<i)}});
  if(feas(adj,bb,rem)){pick=cd;break}}
 const pairs=[];let bye=null;
 pick[1].forEach(([i,j])=>{if(j>=n)bye=a[i].id;else{const[w,b]=pc(a[i],a[j]);pairs.push({w:w.id,b:b.id,res:null})}});
 return{pairs,bye}}

function validar(r){const fatal=[],rep=[],seen=new Set();
 const add=id=>{if(seen.has(id))fatal.push('Jogador duplicado');seen.add(id)};
 r.pairs.forEach(m=>{add(m.w);add(m.b);if(m.w===m.b)fatal.push('Jogador contra si mesmo');if(played(m.w,m.b))rep.push([m.w,m.b])});
 if(r.bye!=null)add(r.bye);
 if(seen.size!==S.players.length)fatal.push('Jogador sem mesa');
 return{fatal,rep}}

function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',3800)}
function cfg(k,v){if(k==='rounds')v=Math.max(1,Math.min(11,Math.round(v)||6));S[k]=v;save();if(k==='rounds'||k==='credit')render()}
function addP(){const n=$('#pn').value.trim(),r=+$('#pr').value||0;
 if(!n)return toast('Digite o nome do jogador.');
 if(S.players.length>=12)return toast('O limite é de 12 participantes.');
 if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))return toast('Já existe um participante com esse nome.');
 S.players.push({id:S.uid++,name:n,rating:r});save();render();$('#pn').focus()}
function delP(id){S.players=S.players.filter(p=>p.id!==id);save();render()}
function editP(id,k,v){const p=S.players.find(x=>x.id===id);v=String(v).trim();
 if(k==='name'){if(!v||S.players.some(x=>x.id!==id&&x.name.toLowerCase()===v.toLowerCase())){toast('Nome vazio ou já utilizado.');return render()}p.name=v}else p.rating=+v||0;save()}
function start(){const n=S.players.length;
 if(n<7||n>12)return toast('Cadastre de 7 a 12 participantes (atualmente: '+n+').');
 if(S.rounds>n-1)return toast('Com '+n+' participantes, o máximo é de '+(n-1)+' rodadas sem repetir confrontos.');
 S.started=true;vr=null;rr=null;gen(true);if(!S.rl.length){S.started=false;save();render()}else T('emparceiramentos')}
function gen(first){if(!S.started)return;const c=S.rl[S.rl.length-1];
 if(c&&c.pairs.some(m=>!m.res))return toast('Registre todos os resultados antes de gerar a próxima rodada.');
 if(S.rl.length>=S.rounds)return;
 const r=pairRound(),v=validar(r);
 if(v.fatal.length)return toast('Erro no emparceiramento: '+v.fatal[0]);
 const push=()=>{S.rl.push(r);save();vr=null;rr=null;if(!first)T('emparceiramentos')};
 if(v.rep.length&&!first)return ask('Não há combinação de confrontos inéditos para esta rodada ('+v.rep.length+' partida(s) se repetiriam).\n\nConfirmar: gerar a rodada com o menor número possível de repetições.\nCancelar: manter o torneio como está.',push);
 push()}
function setR(ri,mi,v){const m=S.rl[ri].pairs[mi];m.res=m.res===v?null:v;save();render()}
function undo(){if(S.rl.length)ask('Desfazer a última rodada gerada? Os resultados dela serão apagados.',()=>{S.rl.pop();save();vr=null;rr=null;render()})}
function reset(){ask('Reiniciar o torneio? Rodadas e resultados serão apagados e os participantes mantidos.',()=>{S.started=false;S.rl=[];save();vr=null;rr=null;render()})}
function wipe(){ask('Apagar TUDO, incluindo os participantes? Esta ação não pode ser desfeita.',()=>ask('Confirma a exclusão de todos os dados?',()=>{S=blank();save();vr=null;rr=null;render()}))}
async function dl(n,t,m){try{if(typeof claude!=='undefined'){const d=await claude.use('downloads');if(!d)return toast('Download indisponível neste ambiente.');await d.save({filename:n,data:t});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}catch(e){if(!e||e.code!=='declined')toast('Não foi possível salvar o arquivo.')}}
function ask(msg,ok,no,ol,nl){const o=document.createElement('div');o.className='modal';o.innerHTML='<div class="box"><p>'+esc(msg).replace(/\n/g,'<br>')+'</p><div class="btns"><button class="pri" id="ay">'+(ol||'Confirmar')+'</button><button id="an">'+(nl||'Cancelar')+'</button></div></div>';document.body.appendChild(o);o.querySelector('#ay').onclick=()=>{o.remove();ok()};o.querySelector('#an').onclick=()=>{o.remove();no&&no()}}
function addLate(n,r){
 if(!n){toast('Digite o nome do participante.');return false}
 if(S.players.length>=12){toast('O limite é de 12 participantes.');return false}
 if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase())){toast('Já existe um participante com esse nome.');return false}
 if(done()){toast('O torneio já foi concluído.');return false}
 const c=S.rl[S.rl.length-1],last=S.rl.length>=S.rounds,hasBye=c&&c.bye!=null;
 if(last&&!hasBye){toast('Não há rodadas restantes para um novo participante.');return false}
 const add=cur=>{const p={id:S.uid++,name:n,rating:r,join:cur?S.rl.length-1:S.rl.length};S.players.push(p);
  if(cur){c.pairs.push({w:c.bye,b:p.id,res:null});c.bye=null}save();render();toast(n+' entrou no torneio.')};
 if(hasBye){const bp=S.players.find(p=>p.id===c.bye).name;
  ask('A rodada '+S.rl.length+' tem BYE para '+bp+'. Deseja colocar '+n+' para jogar contra '+bp+' nesta rodada?',()=>add(true),last?null:()=>add(false),'Jogar nesta rodada',last?'Cancelar':'Entrar na próxima rodada')}
 else add(false);
 return true}
function lateModal(){const o=document.createElement('div');o.className='modal';
 o.innerHTML='<div class="box"><h3>Novo participante</h3><label>Nome<input id="ln"></label><label>Rating (opcional)<input id="lr" type="number"></label><div class="btns"><button class="pri" id="ly">Adicionar</button><button id="lc">Cancelar</button></div></div>';
 document.body.appendChild(o);const ln=o.querySelector('#ln');ln.focus();o.querySelector('#lc').onclick=()=>o.remove();
 o.querySelector('#ly').onclick=()=>{if(addLate(ln.value.trim(),+o.querySelector('#lr').value||0))o.remove()}}
function expJ(){dl('ifestival-xadrez.json',JSON.stringify(S,null,1),'application/json')}
function expC(){const c=x=>String(x).replace('.',',');
 dl('classificacao-ifestival-xadrez.csv','\ufeff'+'Posição;Jogador;Pontos;Vitórias;Empates;Derrotas;Buchholz;Sonneborn-Berger\n'+stats().list.map((p,i)=>[i+1,p.name,c(p.pts),p.w,p.d,p.l,c(p.bh),c(p.sb)].join(';')).join('\n'),'text/csv')}
function T(k){location.hash=k}
function selR(k,i){if(k==='v')vr=i;else rr=i;render()}

const head=(t,s,l)=>`<div class="hd"><h1>${t}</h1>${l&&S.started&&!done()?'<button class="pri" onclick="lateModal()">＋ Novo participante</button>':''}</div><p class="sub">${esc(S.name)}${S.started?' · Rodada '+S.rl.length+' de '+S.rounds:''}${s?' · '+s:''}</p>`;
const empty=()=>`<div class="panel empty"><p>O torneio ainda não foi iniciado.</p><button class="pri" onclick="T('configuracao')">Ir para Configuração</button></div>`;
const tabs=(k,sel)=>`<div class="tabs">${S.rl.map((_,i)=>`<button class="${i===sel?'on':''}" onclick="selR('${k}',${i})">Rodada ${i+1}</button>`).join('')}</div>`;

function vEmp(){if(!S.started)return head('Emparceiramentos')+empty();
 const cur=S.rl.length-1,i=vr==null||vr>cur?cur:vr,r=S.rl[i];
 return head('Emparceiramentos','',1)+`<div class="panel">${tabs('v',i)}<h3>Rodada ${i+1} — Emparceiramentos</h3><div class="wrap"><table><tr><th>Mesa</th><th>Brancas ♔</th><th>Pretas ♚</th><th>Situação</th></tr>
 ${r.pairs.map((m,k)=>`<tr><td class="n">${pad(k)}</td><td>${nm(m.w)}</td><td>${nm(m.b)}</td><td>${m.res?'<span class="ok">Finalizada · '+rl(m.res)+'</span>':'<span class="wt">Aguardando</span>'}</td></tr>`).join('')}</table></div>
 ${r.bye!=null?`<p class="bye">BYE (1 ponto): <b>${nm(r.bye)}</b></p>`:''}</div>`}

function vRes(){if(!S.started)return head('Resultados')+empty();
 const cur=S.rl.length-1,i=rr==null||rr>cur?cur:rr,r=S.rl[i],c=S.rl[cur],pend=c.pairs.filter(m=>!m.res).length,fin=c.pairs.length-pend,last=S.rl.length>=S.rounds;
 return head('Registro de resultados','',1)+`<div class="panel"><h3>Rodada ${cur+1}: ${fin} finalizada(s) · ${pend} restante(s)</h3><div class="prog"><i style="width:${100*fin/c.pairs.length}%"></i></div>
 <div class="btns">${last?'':`<button class="pri lg" ${pend?'disabled':''} onclick="gen()">GERAR PRÓXIMA RODADA</button>`}<button class="dg" onclick="undo()">Desfazer última rodada</button></div></div>
 <div class="panel">${tabs('r',i)}<h3>Rodada ${i+1} — Resultados</h3><div class="wrap"><table><tr><th>Mesa</th><th>Brancas ♔</th><th>Resultado</th><th>Pretas ♚</th></tr>
 ${r.pairs.map((m,k)=>`<tr><td class="n">${pad(k)}</td><td>${nm(m.w)}</td><td class="rb">${[['1-0','1 - 0'],['1/2','½ - ½'],['0-1','0 - 1']].map(([v,t])=>`<button class="${m.res===v?'sel':''}" onclick="setR(${i},${k},'${v}')">${t}</button>`).join('')}</td><td>${nm(m.b)}</td></tr>`).join('')}</table></div>
 ${r.bye!=null?`<p class="bye">BYE (1 ponto): <b>${nm(r.bye)}</b></p>`:''}</div>`}

function vClass(){if(!S.started)return head('Classificação geral')+empty();
 const L=stats().list,fin=done();
 return head('Classificação geral',fin?'Final':'Parcial')+(fin?`<div class="champ">🏆 Campeão: <b>${esc(L[0].name)}</b> — ${fmt(L[0].pts)} pontos</div>`:'')+
 `<div class="panel"><div class="wrap"><table class="cl"><tr><th>Posição</th><th>Jogador</th><th>Pontos</th><th>Vitórias</th><th>Empates</th><th>Derrotas</th><th>Buchholz</th><th>S-B</th></tr>
 ${L.map((p,i)=>`<tr class="p${i<3?i+1:''}"><td>${i+1}º</td><td>${esc(p.name)}${p.join?` <small>(entrou na rodada ${p.join+1})</small>`:''}</td><td><b>${fmt(p.pts)}</b></td><td>${p.w}</td><td>${p.d}</td><td>${p.l}</td><td>${fmt(p.bh)}</td><td>${fmt(p.sb)}</td></tr>`).join('')}</table></div>
 <p><small>Critérios de desempate: 1) confronto direto, 2) Buchholz, 3) Sonneborn-Berger.</small></p>
 <div class="btns"><button onclick="expC()">Exportar CSV</button><button onclick="print()">Imprimir</button></div></div>`}

function vCfg(){const L=S.started,d=L?'disabled':'';
 return head('Configuração')+`<div class="panel"><h3>Torneio</h3><div class="grid">
 <label>Nome<input ${d} value="${esc(S.name)}" onchange="cfg('name',this.value)"></label>
 <label>Número de rodadas<input ${d} type="number" min="1" max="11" value="${S.rounds}" onchange="cfg('rounds',+this.value)"></label>
 <label>Tempo de jogo<input ${d} value="${esc(S.time)}" onchange="cfg('time',this.value)"></label>
 <label>Sistema<input disabled value="Suíço"></label><label>Pontos por rodadas perdidas (entrada tardia)<select onchange="cfg('credit',+this.value)"><option value="0" ${S.credit?'':'selected'}>0 ponto</option><option value="0.5" ${S.credit?'selected':''}>0,5 ponto</option></select></label></div></div>
 <div class="panel"><h3>Participantes (${S.players.length}/12)</h3>
 ${L?'':`<div class="row"><input id="pn" placeholder="Nome do participante" onkeydown="if(event.key==='Enter')$('#pr').focus()"><input id="pr" type="number" placeholder="Rating" onkeydown="if(event.key==='Enter')addP()"><button class="pri" onclick="addP()">Adicionar</button></div>`}
 ${S.players.map((p,i)=>`<div class="row"><input ${d} value="${esc(p.name)}" onchange="editP(${p.id},'name',this.value)"><input ${d} type="number" placeholder="Rating" value="${p.rating||''}" onchange="editP(${p.id},'rating',this.value)">${L?'':`<button class="dg" onclick="delP(${p.id})">Remover</button>`}</div>`).join('')}
 ${L?(done()?'':'<div class="btns"><button class="pri" onclick="lateModal()">＋ Adicionar participante tardio</button></div>'):'<div class="btns"><button class="pri lg" onclick="start()">INICIAR TORNEIO</button></div>'}</div>
 <div class="panel"><h3>Dados</h3><div class="btns"><button onclick="expJ()">Exportar torneio (JSON)</button><button onclick="$('#imp').click()">Importar torneio</button><button class="dg" onclick="reset()">Reiniciar torneio</button><button class="dg" onclick="wipe()">Apagar tudo</button></div></div>`}

const PAGES=[['emparceiramentos','Emparceiramentos',vEmp],['resultados','Resultados',vRes],['classificacao','Classificação',vClass],['configuracao','⚙ Configuração',vCfg]];
function render(){const k=location.hash.slice(1),p=PAGES.find(x=>x[0]===k)||PAGES[0];
 $('#nav').innerHTML=PAGES.map(x=>`<a href="#${x[0]}" class="${x===p?'on':''}">${x[1]}</a>`).join('');
 $('#app').innerHTML=p[2]()}
if(typeof document!=='undefined'){
 addEventListener('hashchange',()=>{render();scrollTo(0,0)});
 addEventListener('storage',e=>{if(e.key===KEY&&location.hash!=='#configuracao'){S=load();render()}});
 $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.players)||!Array.isArray(d.rl))throw 0;
   ask('Importar este torneio substituirá o atual. Continuar?',()=>{S={...blank(),...d};save();vr=null;rr=null;T('emparceiramentos');render();toast('Torneio importado.')})}catch(x){toast('Arquivo inválido.')}};
  r.readAsText(f);e.target.value=''};
 render()}
