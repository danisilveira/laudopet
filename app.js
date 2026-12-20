
const ORG_SIG={fig:['FIG'],vb:['VB'],panc:['PANC'],est:['EST','FG','CG'],alc:['DUO','JEJ','ILE','JICC','CECO','CA','CD'],baco:['BC','BACO'],rins:['RE','RD'],adr:['AE','AD'],bex:['BX'],prost:['PROST'],test:['TE','TD'],ov:['OE','OD','OV'],ut:['UT','CU'],linf:['LN']};
/* ===================== estado ===================== */
const SB=supabase.createClient('https://gknmuxtmvxsulglrwela.supabase.co','sb_publishable_mBaLtjCh0x1j40TcWt2lUw_L9tcZiZ3');
let PERFIL=null,PERFIS={},ME=null,ADMIN=false,URLS={},pres=null,pendRemoto=null;
let LISTA=[];let cur=null;let tab='pac';let filtro='';let busca='';let aberto='fig';
let dirty=false,writing=false,saveT=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fdata=s=>{if(!s)return'';const[a,m,d]=s.split('-');return d+'/'+m+'/'+a};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const espLabel=(e,s)=>e==='canina'?(s==='M'?'Canino':'Canina'):(s==='M'?'Felino':'Felina');
const STL={rascunho:'Rascunho',revisao:'Em revisão',devolvido:'Devolvido para ajuste',final:'Finalizado'};
$('dlSig').innerHTML=SIGLAS.map(s=>`<option value="${s}">`).join('');
function toast(m,t=3200){const e=$('toast');e.textContent=m;e.classList.remove('hide');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.add('hide'),t)}
function ago(ms){const s=(Date.now()-ms)/1000;if(s<60)return'agora';if(s<3600)return'há '+Math.floor(s/60)+' min';if(s<86400)return'há '+Math.floor(s/3600)+' h';return'em '+new Date(ms).toLocaleDateString('pt-BR')}

function novoLaudo(esp,sexo){
  const orgs=modelo(esp).map(o=>({k:o.k,on:!o.off&&(!o.sex||o.sex===sexo),text:o.text,chips:[],m:{},prev:{}}));
  return {id:uid(),pac:{nome:'',tutor:'',especie:esp,sexo,raca:'SRD',peso:'',idade:'',req:'',vet:'',susp:''},
    data:hoje(),titulo:'Relatório ultrassonográfico – Exame abdominal total',orgs,
    tgi:esp==='felina'?TGI.map(([s,r,mx])=>({s,v:'',r,mx})):[],outros:'',imp:SEM_ALT,impAuto:true,
    refs:REFS_GATO,imgs:[],sigPdf:false,status:'rascunho',criado:Date.now(),atualizado:Date.now(),por:ME||''};
}

/* ===================== armazenamento (Supabase) ===================== */
function deLinha(r){const d=r.dados||{};return {...d,id:r.id,status:r.status,atualizado:Date.parse(r.atualizado_em),por:r.atualizado_por,finPor:r.finalizado_por,finEm:r.finalizado_em,numero:r.numero,codigo:r.codigo,retificado:r.retificado_em}}
async function salvarDoc(d){
  const body=JSON.parse(JSON.stringify(d));body.imgs=(body.imgs||[]).filter(i=>i.path).map(({url,...r})=>r);
  ['por','finPor','finEm','atualizado','numero','codigo','retificado'].forEach(k=>delete body[k]);
  const {data,error}=await SB.from('laudos').upsert({id:d.id,dados:body,status:d.status}).select().single();
  if(error)throw error;
  const n=deLinha(data);if(cur&&cur.id===n.id){cur.atualizado=n.atualizado;cur.por=n.por;cur.finPor=n.finPor;cur.finEm=n.finEm;cur.numero=n.numero;cur.codigo=n.codigo;cur.retificado=n.retificado}
  const i=LISTA.findIndex(x=>x.id===n.id);if(i>=0)LISTA[i]=n;else LISTA.push(n);
}
async function apagarDoc(id){
  const {data:fs}=await SB.storage.from('exames').list(id,{limit:1000});
  if(fs&&fs.length)await SB.storage.from('exames').remove(fs.map(f=>id+'/'+f.name));
  const {error}=await SB.from('laudos').delete().eq('id',id);if(error)throw error;
}
async function assinar(imgs){const ps=(imgs||[]).map(i=>i.path).filter(p=>p&&!URLS[p]);if(!ps.length)return;const {data}=await SB.storage.from('exames').createSignedUrls(ps,21600);(data||[]).forEach(d=>{if(d.signedUrl)URLS[d.path]=d.signedUrl})}
function somenteLeitura(){return !!cur&&cur.status==='final'&&!ADMIN}
function marcar(){if(!cur)return;if(somenteLeitura()){toast('Laudo finalizado: somente leitura. Peça para a Dra. Catherine reabrir.');return}dirty=true;$('saved').textContent='· salvando…';clearTimeout(saveT);saveT=setTimeout(flush,900)}
async function flush(){
  if(!cur||writing||!dirty)return;writing=true;dirty=false;
  try{await salvarDoc(cur);$('saved').textContent='· salvo'}
  catch(e){$('saved').textContent='· erro ao salvar';toast(e.message||'Erro ao salvar',6000);if(!/finaliz/i.test(e.message||''))dirty=true}
  writing=false;if(dirty)setTimeout(flush,2500);
}

/* ===================== lista ===================== */
function renderLista(){
  const q=busca.toLowerCase();
  const arr=LISTA.filter(d=>(!filtro||d.status===filtro)&&(!q||[d.pac?.nome,d.pac?.tutor,d.pac?.req,d.pac?.vet].join(' ').toLowerCase().includes(q))).sort((a,b)=>(b.atualizado||0)-(a.atualizado||0));
  const el=$('lista');
  if(!arr.length){el.innerHTML='<div class="empty">'+(LISTA.length?'Nenhum laudo com esse filtro.':'Nenhum laudo ainda. Toque em <b>+ Novo laudo</b> para começar.')+'</div>';return}
  el.innerHTML=arr.map(d=>`<button class="lc ${esc(d.status)}" data-id="${esc(d.id)}"><b>${esc(d.pac?.nome||'Sem nome')} · ${esc(d.pac?.tutor||'—')}</b>
   <span class="mut">${esc(espLabel(d.pac?.especie,d.pac?.sexo))}${d.pac?.idade?' · '+esc(d.pac.idade):''} · ${esc(fdata(d.data))} · ${(d.imgs||[]).length} imagens</span>
   <span class="mut">${esc(d.pac?.req||'')}${d.pac?.vet?' · '+esc(d.pac.vet):''}</span>
   <span class="st ${esc(d.status)}">${esc(STL[d.status]||d.status)}</span>
   <span class="mut" data-por="${esc(d.por||'')}">Editado ${esc(ago(d.atualizado||0))}</span></button>`).join('');
  nomes();
}
function nomes(){document.querySelectorAll('[data-por]').forEach(e=>{const p=PERFIS[e.dataset.por];if(p&&!e.dataset.done){e.dataset.done=1;e.textContent+=' por '+(p.nome||p.email)}})}
$('lista').onclick=e=>{const b=e.target.closest('[data-id]');if(b)abrir(b.dataset.id)};

/* ===================== editor ===================== */
async function abrir(id){
  const d=LISTA.find(x=>x.id===id);if(!d)return;
  cur=JSON.parse(JSON.stringify(d));cur.imgs=cur.imgs||[];vk=0;aberto=cur.orgs[0]?.k;
  await assinar(cur.imgs);presenca();
  tab=cur.pac.nome?(cur.imgs.length?'ana':'img'):'pac';mostrar('edit');
}
function mostrar(v){
  $('vEdit').classList.toggle('hide',v!=='edit');
  if(v==='edit'){['vLista','vAgenda','vCad','vInicio','vFin','mods'].forEach(i=>$(i).classList.add('hide'));$('bNovo').classList.add('hide');$('eStatus').querySelector('[value=final]').disabled=!ADMIN;$('bDel').classList.toggle('hide',!ADMIN);$('eStatus').value=cur.status;titulo();renderTab()}else{estacionar();sairPresenca();cur=null;irModulo(MOD)}
  window.scrollTo(0,0);
}
function titulo(){const p=cur.pac;$('eTitulo').textContent=(p.nome||'Novo paciente')+(p.tutor?' · '+p.tutor:'');$('eSub').textContent=[espLabel(p.especie,p.sexo),p.idade,p.req].filter(Boolean).join(' · ')}
function irPara(t){tab=t;renderTab();window.scrollTo(0,0)}
function renderTab(){
  const ord=['pac','img','ana','pdf'];
  $('steps').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.t===tab);b.classList.toggle('done',ord.indexOf(b.dataset.t)<ord.indexOf(tab))});
  const P=$('pane');P.onclick=P.oninput=P.onchange=null;P.classList.toggle('wide',tab==='ana');
  if(tab!=='ana')estacionar();
  ({pac:tPac,img:tImg,ana:tAna,pdf:tPdf})[tab]();
  roAplicar();
}
function roAplicar(){
  const P=$('pane');const old=$('roBan');if(old)old.remove();const ro=somenteLeitura();
  $('eStatus').disabled=ro;['vB','vC','vSig','vOn','vRst'].forEach(i=>$(i).disabled=ro);
  if(cur&&cur.status==='final'){const f=PERFIS[cur.finPor];const b=document.createElement('div');b.id='roBan';b.className='banner';b.style.cssText='border-radius:12px;margin:0 0 12px';
    b.textContent='Laudo finalizado'+(f?' por '+(f.nome||f.email):'')+(cur.finEm?' em '+new Date(cur.finEm).toLocaleString('pt-BR'):'')+(ro?'. Somente leitura.':'. Para editar, mude o status para Em revisão.');(tab==='ana'&&$('aR')?$('aR'):P).prepend(b)}
  if(ro)P.querySelectorAll('textarea,input,select,.chips button,[data-a=reset],#regen,[data-x],[data-u],[data-d],[data-t]').forEach(e=>{if(!VW.contains(e))e.disabled=true});
}

/* --- 1. paciente --- */
function datalist(campo){return [...new Set(LISTA.map(d=>d.pac?.[campo]).filter(Boolean))].slice(0,60).map(v=>`<option value="${esc(v)}">`).join('')}
function tPac(){
  const p=cur.pac;
  const F=(k,l,ph='',dl)=>`<label class="f">${l}<input data-p="${k}" value="${esc(p[k])}" placeholder="${esc(ph)}" ${dl?`list="dl_${k}"`:''}>${dl?`<datalist id="dl_${k}">${datalist(k)}</datalist>`:''}</label>`;
  $('pane').innerHTML=`<div class="card"><h3 style="font-size:22px;margin-bottom:14px">Dados do paciente</h3><div class="grid2">
   ${F('nome','Nome do paciente','Shoyu')}${F('tutor','Tutor','Silvana')}
   <label class="f">Espécie<input value="${esc(espLabel(p.especie,p.sexo))}" disabled title="Para mudar a espécie use ⋯ › Recarregar modelo"></label>
   <label class="f">Sexo<select data-p="sexo"><option value="M"${p.sexo==='M'?' selected':''}>Macho</option><option value="F"${p.sexo==='F'?' selected':''}>Fêmea</option></select></label>
   ${F('raca','Raça','SRD')}${F('idade','Idade','11A')}${F('peso','Peso','X')}
   ${F('req','Requisitante','VETSC JP',1)}${F('vet','Médico(a) veterinário(a)','Dra Giovanna',1)}${F('susp','Suspeita clínica','Check-up')}
   <label class="f">Data do exame<input type="date" id="pData" value="${esc(cur.data)}"></label>
   <label class="f">Título<input id="pTit" value="${esc(cur.titulo)}"></label>
  </div></div>
  <div class="next"><button class="btn pri" id="go">Próximo: anexar imagens →</button></div>`;
  $('pane').querySelectorAll('[data-p]').forEach(i=>i.addEventListener('input',()=>{
    const k=i.dataset.p;p[k]=i.value;
    if(k==='sexo')cur.orgs.forEach(o=>{const t=tpl(p.especie,o.k);if(t&&t.sex)o.on=t.sex===p.sexo&&!t.off});
    titulo();marcar()}));
  $('pData').addEventListener('input',e=>{cur.data=e.target.value;marcar()});
  $('pTit').addEventListener('input',e=>{cur.titulo=e.target.value;marcar()});
  $('go').onclick=()=>irPara('img');
}

/* --- 2. imagens --- */
function imgUrl(i){return i.url||URLS[i.path]||''}
function tImg(){
  $('pane').innerHTML=`<div class="drop" id="drop"><h3>Anexe as imagens do exame</h3><p class="mut" style="margin:0 0 14px">JPG ou PNG do pendrive ou da pasta. Pode escolher todas de uma vez ou arrastar para cá.</p>
   <label class="btn pri" style="cursor:pointer">Escolher imagens<input type="file" id="fIn" accept="image/*" multiple hidden></label>
   <div class="mut" id="prog" style="margin-top:10px"></div></div>
   <p class="mut">Coloque a sigla (BX, RE, JICC…) para o sistema mostrar a imagem certa quando você abrir cada órgão na análise. A ordem aqui é a ordem no PDF, 8 por página.</p>
   <div class="imgs" id="imgs"></div>
   <div class="next" style="margin-top:16px"><button class="btn ghost" id="back">← Paciente</button><button class="btn pri" id="go">Próximo: análise →</button></div>`;
  gridImgs();
  const fi=$('fIn');fi.onchange=()=>{enviar([...fi.files]);fi.value=''};
  const d=$('drop');d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');
  d.ondrop=e=>{e.preventDefault();d.classList.remove('over');enviar([...e.dataTransfer.files].filter(f=>f.type.startsWith('image/')))};
  $('back').onclick=()=>irPara('pac');$('go').onclick=()=>irPara('ana');
}
function gridImgs(){
  const g=$('imgs');if(!g)return;let n=0;
  g.innerHTML=cur.imgs.map((i,k)=>{if(i.on)n++;return `<div class="it${i.on?'':' off'}">
   <button class="th" data-v="${k}" aria-label="Abrir imagem ${k+1}"><img src="${esc(imgUrl(i))}" alt="" loading="lazy" style="filter:brightness(${i.b||100}%) contrast(${i.c||100}%)"></button>
   <div class="ctl"><span class="num">${i.on?'#'+n:'fora'}</span><input list="dlSig" data-s="${k}" value="${esc(i.sig||'')}" placeholder="Sigla" aria-label="Sigla">
   <button class="ib" data-u="${k}" aria-label="Mover para trás">↑</button><button class="ib" data-d="${k}" aria-label="Mover para frente">↓</button>
   <button class="ib" data-t="${k}" aria-label="${i.on?'Tirar do PDF':'Pôr no PDF'}">${i.on?'✓':'+'}</button><button class="ib" data-x="${k}" aria-label="Remover">✕</button></div></div>`}).join('');
  g.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const D=b.dataset,a=cur.imgs;
    if(D.v!=null){vk=+D.v;return abrirFull()}
    if(D.u!=null&&+D.u>0)[a[+D.u-1],a[+D.u]]=[a[+D.u],a[+D.u-1]];
    else if(D.d!=null&&+D.d<a.length-1)[a[+D.d+1],a[+D.d]]=[a[+D.d],a[+D.d+1]];
    else if(D.t!=null)a[+D.t].on=!a[+D.t].on;
    else if(D.x!=null)return confirmar('Remover esta imagem do laudo?','Remover',async()=>{const [r]=a.splice(+D.x,1);if(r.path){try{await SB.storage.from('exames').remove([r.path])}catch(e){}}if(vk>=a.length)vk=Math.max(0,a.length-1);gridImgs();marcar()});
    else return;
    gridImgs();marcar();
  };
  g.oninput=e=>{const s=e.target.dataset.s;if(s!=null){cur.imgs[+s].sig=e.target.value.toUpperCase();marcar()}};
}
function reduzir(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res({b,w:c.width,h:c.height}):rej(),'image/jpeg',.9)};im.onerror=rej;im.src=u})}
async function enviar(files){
  if(!files.length)return;const p=$('prog');let ok=0;
  for(const [n,f] of files.entries()){
    if(p)p.textContent=`Enviando ${n+1} de ${files.length}…`;
    try{const {b,w,h}=await reduzir(f);
      const path=cur.id+'/'+uid()+'.jpg';const {error}=await SB.storage.from('exames').upload(path,b,{contentType:'image/jpeg'});if(error)throw error;
      URLS[path]=URL.createObjectURL(b);cur.imgs.push({path,w,h,on:true,sig:'',b:100,c:100});
      ok++;gridImgs();tira();
    }catch(e){toast('Não consegui enviar '+f.name+(e&&e.message?': '+e.message:''),5000)}
  }
  if(p)p.textContent=ok?`${ok} imagem(ns) anexada(s).`:'';marcar();
  if(tab==='ana')carregaV();
}

/* --- visualizador (acoplado na análise ou em tela cheia) --- */
let vk=0,vs={s:1,x:0,y:0,f:1},ptr=new Map(),pinch=null;
const VW=$('vw');
function estacionar(){if(VW.parentElement!==document.body)document.body.appendChild(VW);VW.className='vw full hide';document.body.style.overflow=''}
function acoplar(host){host.appendChild(VW);VW.className='vw dock';$('vX').classList.add('hide');$('vFull').classList.remove('hide');carregaV()}
function abrirFull(){VW.classList.remove('hide','dock');VW.classList.add('full');document.body.style.overflow='hidden';$('vX').classList.remove('hide');$('vFull').classList.add('hide');carregaV()}
function fecharFull(){if(tab==='ana'&&$('aL')){VW.classList.remove('full');VW.classList.add('dock');document.body.style.overflow='';$('vX').classList.add('hide');$('vFull').classList.remove('hide');requestAnimationFrame(fit)}else{estacionar();if(tab==='img')gridImgs()}}
function carregaV(){
  const n=cur.imgs.length;const im=$('vI'),ve=$('vE');
  if(!n){im.classList.add('hide');ve.classList.remove('hide');ve.innerHTML='<div>Nenhuma imagem anexada.<br><br><label class="btn pri" style="cursor:pointer">Anexar imagens<input type="file" accept="image/*" multiple hidden id="fIn2"></label></div>';$('fIn2').onchange=e=>enviar([...e.target.files]);$('vT').textContent='Sem imagens';$('vAdj').classList.add('hide');tira();return}
  if(vk>=n)vk=n-1;
  im.classList.remove('hide');ve.classList.add('hide');$('vAdj').classList.remove('hide');
  const i=cur.imgs[vk];im.onload=fit;if(im.getAttribute('src')!==imgUrl(i))im.src=imgUrl(i);else fit();
  $('vT').textContent=`${vk+1}/${n}${i.sig?' · '+i.sig:''}`;$('vB').value=i.b||100;$('vC').value=i.c||100;$('vSig').value=i.sig||'';$('vOn').checked=!!i.on;filt();tira();marcaNav();
}
function tira(){
  const s=$('vStrip');if(!cur){s.innerHTML='';return}
  s.innerHTML=cur.imgs.map((i,k)=>`<button data-k="${k}" class="${k===vk?'on':''}" aria-label="Imagem ${k+1}"><img src="${esc(imgUrl(i))}" alt="" loading="lazy">${i.sig?`<span>${esc(i.sig)}</span>`:''}</button>`).join('')+`<label class="add" title="Anexar mais" style="flex:none;width:64px;height:64px;border:2px dashed #ffffff40;border-radius:6px;display:grid;place-items:center;font-size:26px;cursor:pointer">+<input type="file" accept="image/*" multiple hidden id="fIn3"></label>`;
  $('fIn3').onchange=e=>enviar([...e.target.files]);
  const on=s.querySelector('.on');if(on)on.scrollIntoView({block:'nearest',inline:'nearest'});
}
$('vStrip').onclick=e=>{const b=e.target.closest('[data-k]');if(b){vk=+b.dataset.k;carregaV()}};
function filt(){const i=cur.imgs[vk];if(i)$('vI').style.filter=`brightness(${i.b||100}%) contrast(${i.c||100}%)`}
function apl(){$('vI').style.transform=`translate(${vs.x}px,${vs.y}px) scale(${vs.s})`;$('vZ').textContent=Math.round(vs.s/vs.f*100)+'%'}
function fit(){const S=$('vS').getBoundingClientRect(),im=$('vI');const w=im.naturalWidth||1,h=im.naturalHeight||1;const s=Math.min(S.width/w,S.height/h)||1;vs={s,x:(S.width-w*s)/2,y:(S.height-h*s)/2,f:s};apl()}
function zoom(f,cx,cy){const S=$('vS').getBoundingClientRect();if(cx==null){cx=S.width/2;cy=S.height/2}const ns=Math.max(vs.f*0.5,Math.min(vs.f*12,vs.s*f));const r=ns/vs.s;vs.x=cx-(cx-vs.x)*r;vs.y=cy-(cy-vs.y)*r;vs.s=ns;apl()}
{
  const S=$('vS');
  S.addEventListener('wheel',e=>{e.preventDefault();const r=S.getBoundingClientRect();zoom(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  S.addEventListener('pointerdown',e=>{if(e.target.closest('label,button'))return;S.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptr.size===2){const [a,b]=[...ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}});
  S.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const p=ptr.get(e.pointerId);const r=S.getBoundingClientRect();
    if(ptr.size===1){vs.x+=e.clientX-p.x;vs.y+=e.clientY-p.y;apl()}
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptr.size===2&&pinch){const [a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoom(d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch.d=d}});
  const up=e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=null};S.addEventListener('pointerup',up);S.addEventListener('pointercancel',up);
  S.addEventListener('dblclick',e=>{const r=S.getBoundingClientRect();if(vs.s>vs.f*1.5)fit();else zoom(2.5,e.clientX-r.left,e.clientY-r.top)});
  $('vMais').onclick=()=>zoom(1.4);$('vMenos').onclick=()=>zoom(1/1.4);$('vFit').onclick=fit;$('vX').onclick=fecharFull;$('vFull').onclick=abrirFull;
  $('vPrev').onclick=()=>{if(vk>0){vk--;carregaV()}};$('vNext').onclick=()=>{if(vk<cur.imgs.length-1){vk++;carregaV()}};
  $('vB').oninput=e=>{cur.imgs[vk].b=+e.target.value;filt();marcar()};$('vC').oninput=e=>{cur.imgs[vk].c=+e.target.value;filt();marcar()};
  $('vSig').oninput=e=>{cur.imgs[vk].sig=e.target.value.toUpperCase();$('vT').textContent=`${vk+1}/${cur.imgs.length}${cur.imgs[vk].sig?' · '+cur.imgs[vk].sig:''}`;tira();marcaNav();marcar()};
  $('vOn').onchange=e=>{cur.imgs[vk].on=e.target.checked;marcar()};
  $('vRst').onclick=()=>{const i=cur.imgs[vk];i.b=100;i.c=100;$('vB').value=100;$('vC').value=100;filt();fit();marcar()};
  addEventListener('keydown',e=>{if(VW.classList.contains('hide')||!cur)return;if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    if(e.key==='Escape'&&VW.classList.contains('full'))fecharFull();else if(e.key==='ArrowLeft')$('vPrev').click();else if(e.key==='ArrowRight')$('vNext').click();else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4)});
  new ResizeObserver(()=>{if(!VW.classList.contains('hide')&&cur&&cur.imgs.length)fit()}).observe(S);
}

