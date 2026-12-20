/* --- 3. análise (tela dividida) --- */
function syncMs(o,t){(t.ms||[]).forEach(m=>{const r=o.text.match(m.re);o.m[m.id]=r&&r[2]!=='__'?r[2]:''})}
function fora(m,v){const n=num(v);if(n==null)return false;return (m.max!=null&&n>m.max)||(m.min!=null&&n<m.min)}
function alterado(o,t){return o.chips.length>0||(t.ms||[]).some(m=>fora(m,o.m[m.id]))}
function resumo(o,t){if(!o.on)return{t:'Fora do laudo',a:0};const c=o.chips.map(id=>(t.chips.find(x=>x.id===id)||{}).label).filter(Boolean);const f=(t.ms||[]).filter(m=>fora(m,o.m[m.id])).map(m=>m.label+' fora');const all=[...c,...f];return all.length?{t:all.join(' · '),a:1}:{t:o.text.includes('__')?'Normal · faltam medidas':'Normal',a:0}}
function cardOrg(o){
  const t=tpl(cur.pac.especie,o.k);if(!t)return'';
  syncMs(o,t);const r=resumo(o,t);
  const msv=(t.ms||[]).filter(m=>m.re.test(o.text));
  return `<div class="card oc${o.on?'':' off'}${aberto===o.k?' open':''}" id="o_${o.k}" data-k="${o.k}">
   <button class="oh" data-a="tog" aria-expanded="${aberto===o.k}"><h3>${esc(t.label)}</h3><span class="sum${r.a?' alt':''}">${esc(r.t)}</span><span class="chev">›</span></button>
   <div class="ob">
   ${t.chips.length?`<div class="chips">${t.chips.map(c=>`<button data-c="${c.id}" class="${o.chips.includes(c.id)?'on':''}" aria-pressed="${o.chips.includes(c.id)}">${esc(c.label)}</button>`).join('')}</div>`:''}
   ${msv.length?`<div class="ms">${msv.map(m=>{const b=fora(m,o.m[m.id]);return `<label class="mi${b?' bad':''}"><span>${esc(m.label)} cm${m.ref?' · N '+esc(m.ref):''}${b?' · fora':''}</span><input inputmode="decimal" data-m="${m.id}" value="${esc(o.m[m.id])}" placeholder="0,00"></label>`}).join('')}</div>`:''}
   <textarea data-a="text" rows="4" aria-label="Texto de ${esc(t.label)}">${esc(o.text)}</textarea>
   ${t.tgi?tabelaTgi():''}
   <div class="orow"><label class="sw"><input type="checkbox" data-a="on"${o.on?' checked':''}> Sai no laudo</label><button class="lnk" data-a="reset">Restaurar texto normal</button></div>
   </div></div>`;
}
function tabelaTgi(){
  return `<h3 style="font-size:15px;margin:12px 0 6px">Tabela do trato gastrointestinal</h3><table class="tgi"><thead><tr><th>Segmento</th><th>Medida</th><th>Ref.</th></tr></thead><tbody>
  ${cur.tgi.map((r,i)=>`<tr class="${tgiBad(r)?'bad':''}"><td><input data-g="${i}" data-f="s" value="${esc(r.s)}" aria-label="Segmento"></td><td><input data-g="${i}" data-f="v" value="${esc(r.v)}" placeholder="—" aria-label="Medida ${esc(r.s)}"></td><td>${esc(r.r)}</td></tr>`).join('')}</tbody></table>
  <p class="mut" style="font-size:12px">Várias medidas: 0,27cm – 0,20cm. Vermelho: acima da referência. Linha vazia não sai no laudo.</p>`;
}
function tgiBad(r){return (r.v.match(/\d+,?\d*/g)||[]).some(x=>num(x)>r.mx)}
function tAna(){
  $('pane').innerHTML=`<div class="ana" id="ana"><div class="aL" id="aL"></div><div class="aR" id="aR">
   <nav class="onav" id="onav"></nav>${cur.orgs.map(cardOrg).join('')}
   <div class="card"><h3 style="font-size:18px;margin-bottom:8px">Outros achados</h3><textarea id="outros" rows="3" placeholder="Ex.: Evidencia-se aumento de volume em região perineal… (sai depois das Observações)">${esc(cur.outros)}</textarea></div>
   <div class="next"><button class="btn pri" id="go">Próximo: laudo e PDF →</button></div></div></div>`;
  altura();acoplar($('aL'));navOrg();
  $('aR').querySelectorAll('.oc.open textarea,#outros').forEach(auto);
  $('outros').addEventListener('input',e=>{cur.outros=e.target.value;auto(e.target);marcar()});
  $('go').onclick=()=>irPara('pdf');
  const P=$('pane');P.onclick=clickOrg;P.oninput=inputOrg;P.onchange=e=>{if(e.target.type==='checkbox'&&e.target.dataset.a)inputOrg(e)};
}
function altura(){const h=(window.innerWidth>900?$('top').offsetHeight+$('ebar').offsetHeight+($('banner').offsetHeight||0):0);document.documentElement.style.setProperty('--hh',h+'px')}
addEventListener('resize',()=>{if(tab==='ana')altura()});
function navOrg(){
  const n=$('onav');if(!n)return;const sig=(cur.imgs[vk]||{}).sig;
  n.innerHTML=cur.orgs.map(o=>{const t=tpl(cur.pac.especie,o.k);return t?`<button data-j="${o.k}" class="${o.on?'':'off'} ${alterado(o,t)?'alt':''} ${aberto===o.k?'cur':''}">${esc(t.label)}</button>`:''}).join('');
}
function marcaNav(){/* destaca o órgão da imagem atual */const n=$('onav');if(!n)return;const sig=(cur.imgs[vk]||{}).sig;n.querySelectorAll('[data-j]').forEach(b=>b.style.boxShadow=sig&&(ORG_SIG[b.dataset.j]||[]).includes(sig)?'0 0 0 2px var(--acc) inset':'')}
function auto(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'}
function trocarCard(o){const old=$('o_'+o.k);if(!old)return;const w=document.createElement('div');w.innerHTML=cardOrg(o);const n=w.firstElementChild;old.replaceWith(n);n.querySelectorAll('textarea').forEach(auto);navOrg();marcaNav()}
function abrirOrg(k,rolar){
  const ant=aberto;aberto=(ant===k&&!rolar)?null:k;
  [ant,k].forEach(x=>{const o=cur.orgs.find(y=>y.k===x);if(o)trocarCard(o)});
  if(aberto){const sig=ORG_SIG[k]||[];const ix=cur.imgs.findIndex(i=>sig.includes(i.sig));if(ix>=0&&ix!==vk){vk=ix;carregaV()}
    const el=$('o_'+k);if(el){const wide=window.innerWidth>900;if(wide)el.scrollIntoView({block:'start',behavior:'smooth'});else{const y=el.getBoundingClientRect().top+scrollY-(innerHeight*.46)-52;scrollTo({top:y,behavior:'smooth'})}}}
}
function clickOrg(e){
  const j=e.target.closest('[data-j]');if(j)return abrirOrg(j.dataset.j,true);
  const card=e.target.closest('.oc');if(!card)return;
  const o=cur.orgs.find(x=>x.k===card.dataset.k),t=tpl(cur.pac.especie,o.k);
  if(e.target.closest('[data-a=tog]'))return abrirOrg(o.k,false);
  const cb=e.target.closest('[data-c]');
  if(cb){
    const c=t.chips.find(x=>x.id===cb.dataset.c);const on=o.chips.includes(c.id);let falhou=false;
    if(c.set){if(!on){o.prev[c.id]=o.text;o.text=c.set}else{o.text=o.prev[c.id]??t.text;delete o.prev[c.id]}}
    else c.reps.forEach(([a,b])=>{const[f,r]=on?[b,a]:[a,b];if(o.text.includes(f))o.text=o.text.replace(f,r);else if(f!==r)falhou=true});
    o.chips=on?o.chips.filter(x=>x!==c.id):[...o.chips,c.id];
    if(!on)o.on=true;
    if(falhou)toast('Não achei o trecho padrão no texto (ele foi editado). Ajuste o texto à mão.');
    trocarCard(o);autoImp();marcar();return;
  }
  if(e.target.closest('[data-a=reset]')){o.text=t.text;o.chips=[];o.m={};o.prev={};trocarCard(o);autoImp();marcar()}
}
function inputOrg(e){
  const el=e.target;const card=el.closest('.oc');
  if(el.dataset.g!=null){const r=cur.tgi[+el.dataset.g];r[el.dataset.f]=el.value;el.closest('tr').classList.toggle('bad',tgiBad(r));marcar();return}
  if(!card)return;
  const o=cur.orgs.find(x=>x.k===card.dataset.k),t=tpl(cur.pac.especie,o.k);
  if(el.dataset.a==='on'){if(o.on===el.checked)return;o.on=el.checked;trocarCard(o);autoImp();marcar();return}
  if(el.dataset.a==='text'){o.text=el.value;auto(el);syncMs(o,t);card.querySelectorAll('[data-m]').forEach(i=>{if(document.activeElement!==i)i.value=o.m[i.dataset.m]||''});marcar();return}
  if(el.dataset.m){
    const m=t.ms.find(x=>x.id===el.dataset.m);const v=el.value.trim().replace('.',',');o.m[m.id]=v;
    o.text=o.text.replace(m.re,(_,a,b,c)=>a+(v||'__')+c);
    card.querySelector('textarea').value=o.text;
    const lab=el.closest('.mi'),b=fora(m,v);lab.classList.toggle('bad',b);
    lab.querySelector('span').textContent=m.label+' cm'+(m.ref?' · N '+m.ref:'')+(b?' · fora':'');
    const r=resumo(o,t),s=card.querySelector('.sum');s.textContent=r.t;s.classList.toggle('alt',!!r.a);
    navOrg();marcar();
  }
}

/* --- 4. laudo e PDF --- */
function gerarImpDe(d){
  /* uma linha "Imagens ... sugerem:" para cada órgão do laudo; as alterações marcadas já entram preenchidas.
     Linhas que ficarem vazias não saem no PDF. */
  const L=[];
  d.orgs.forEach(o=>{if(!o.on)return;const t=tpl(d.pac.especie,o.k);if(!t||!t.imp)return;
    const it=o.chips.map(id=>t.chips.find(c=>c.id===id)).filter(c=>c&&c.imp).map(c=>c.imp);
    L.push(t.imp+': '+it.join(' / '))});
  return L.join('\n');
}
function gerarImp(){return gerarImpDe(cur)}
function autoImp(){if(cur.impAuto)cur.imp=gerarImp()}
function tPdf(){
  const L=pendencias(),ni=cur.imgs.filter(i=>i.on).length;
  $('pane').innerHTML=`<div class="lay"><div>
   <div class="card"><div class="orow" style="margin-bottom:6px"><h3 style="font-size:20px">Impressão diagnóstica</h3><button class="btn ghost" id="regen">Refazer pelas alterações</button></div>
    <p class="mut" id="impInfo" style="margin-top:0">${cur.impAuto?'Montada a partir das alterações marcadas na análise. Se editar, ela para de se atualizar sozinha.':'Editada à mão.'}</p>
    <textarea id="imp" rows="6">${esc(cur.imp)}</textarea><p class="mut">Uma conclusão por linha. O trecho até “sugerem:” sai em negrito.</p></div>
   <div class="card"><h3 style="font-size:18px;margin-bottom:8px">Referências</h3><textarea id="refs" rows="4" placeholder="Opcional">${esc(cur.refs)}</textarea>
    <label class="sw" style="margin-top:8px"><input type="checkbox" id="sigPdf"${cur.sigPdf?' checked':''}> Escrever a sigla sobre cada imagem no PDF</label></div>
   <div class="card"><h3 style="font-size:18px;margin-bottom:10px">Antes de gerar</h3><ul class="ck">
    <li class="${cur.pac.nome&&cur.pac.tutor?'':'no'}"><b>${cur.pac.nome&&cur.pac.tutor?'✓':'!'}</b>Dados do paciente</li>
    <li class="${ni?'':'no'}"><b>${ni?'✓':'!'}</b>${ni} imagem(ns) no PDF</li>
    <li class="${L.length?'no':''}"><b>${L.length?'!':'✓'}</b>${L.length?'Pendente: '+esc(L.join(' · ')):'Sem medidas pendentes'}</li>
    <li><b>✓</b>Timbrado e assinatura da Dra. Catherine Bicca Fragoso em todas as páginas</li></ul>
    <div class="next" style="margin-top:14px"><button class="btn ghost" id="back">← Análise</button><button class="btn pri" id="bPdf">Gerar PDF</button></div></div>
  </div><div class="prevw" id="prev"></div></div>`;
  prev();
  $('pane').querySelectorAll('textarea').forEach(auto);
  $('imp').addEventListener('input',e=>{cur.imp=e.target.value;cur.impAuto=false;auto(e.target);$('impInfo').textContent='Editada à mão.';marcar();prevT()});
  $('regen').onclick=()=>{cur.impAuto=true;cur.imp=gerarImp();tPdf();marcar()};
  $('refs').addEventListener('input',e=>{cur.refs=e.target.value;auto(e.target);marcar();prevT()});
  $('sigPdf').onchange=e=>{cur.sigPdf=e.target.checked;marcar()};
  $('bPdf').onclick=pdf;$('back').onclick=()=>irPara('ana');
}
let pvT=null;function prevT(){clearTimeout(pvT);pvT=setTimeout(prev,400)}
function blocos(){
  const B=[];const sp=cur.pac.especie;
  cur.orgs.forEach(o=>{if(!o.on)return;const t=tpl(sp,o.k);if(!t)return;
    o.text.split('\n').filter(s=>s.trim()).forEach((s,i)=>B.push({lab:i===0?t.label+':':'',txt:s,cont:i>0}));
    if(t.tgi&&cur.tgi.some(r=>r.v.trim()))B.push({tgi:true});
  });
  if(cur.outros.trim())cur.outros.split('\n').filter(s=>s.trim()).forEach(s=>B.push({lab:'',txt:s}));
  return B;
}
function hl(s){return esc(s).replace(/__/g,'<span class="pend">__</span>')}
function impLinhas(){
  const L=cur.imp.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/^(.*?sugerem?:)\s*(.*)$/i);return m?{b:m[1],t:m[2]}:{b:'',t:s}})
    .filter(l=>!l.b||l.t.replace(/[;.\s]/g,''));
  if(!L.length)return[{b:'',t:SEM_ALT}];
  return L.map((l,i)=>({...l,t:l.t.replace(/[;.]\s*$/,'')+(i===L.length-1?'.':';')}));
}
function prev(){
  const el=$('prev');if(!el)return;const p=cur.pac;
  const pt=[['Nome',p.nome],['Tutor',p.tutor],['Espécie',espLabel(p.especie,p.sexo)],['Requisitante',p.req],['Sexo',p.sexo==='M'?'Macho':'Fêmea'],['Médico(a) Veterinário(a)',p.vet],['Raça',p.raca],['Peso',p.peso],['Idade',p.idade],['Suspeita clínica',p.susp]];
  const ims=cur.imgs.filter(i=>i.on);
  el.innerHTML=`<div class="paper"><div class="hd"></div><div class="bd">
   <div class="pt">${pt.map(([a,b])=>`<div>${esc(a)}: ${esc(b)}</div>`).join('')}</div>
   <div class="ti">${esc(cur.titulo)}<br>${esc(fdata(cur.data))}</div>
   ${blocos().map(b=>b.tgi?`<div class="tg"><b><u>Segmento Gastrointestinal</u></b><b><u>Medidas Ultrassom</u></b><b><u>Valor de Referência</u></b>${cur.tgi.filter(r=>r.v.trim()).map(r=>`<b><u>${esc(r.s)}</u></b><span>${esc(r.v)}</span><span>${esc(r.r)}</span>`).join('')}</div>`:`<p${b.cont?' style="margin-top:-12px"':''}>${b.lab?`<b>${esc(b.lab)}</b> `:''}${hl(b.txt)}</p>`).join('')}
   <p><b>Impressão Diagnóstica:</b></p>
   ${impLinhas().map(l=>`<p style="margin:0 0 2px 24px;text-indent:-14px;text-align:left">• ${l.b?`<b>${esc(l.b)}</b> `:''}${hl(l.t)}</p>`).join('')}
   ${cur.refs.trim()?`<p style="text-align:left"><b>Referências:</b><br>${esc(cur.refs).replace(/\n/g,'<br>')}</p>`:''}
   ${ims.length?`<div class="pimgs">${ims.map(i=>`<img src="${esc(imgUrl(i))}" alt="" style="filter:brightness(${i.b||100}%) contrast(${i.c||100}%)">`).join('')}</div>`:''}
  </div><div class="ft" role="img" aria-label="Assinatura da Dra. Catherine Bicca Fragoso e rodapé"></div></div>
  <p style="color:#fff;font-size:13px;text-align:center;margin:10px 0 0">Prévia corrida. No PDF o texto vai em páginas A4, com timbrado e assinatura em todas, e as imagens 8 por página.</p>`;
}

/* ===================== PDF ===================== */
let jsPDFp=null;
function carregaJs(){if(jsPDFp)return jsPDFp;jsPDFp=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=()=>res(window.jspdf.jsPDF);s.onerror=()=>{jsPDFp=null;rej(new Error('Não consegui carregar o gerador de PDF'))};document.head.appendChild(s)});return jsPDFp}
async function dataUrl(u){const r=await fetch(u);const b=await r.blob();return await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b)})}
function pendencias(){
  const L=[];const p=cur.pac;if(!p.nome)L.push('Nome do paciente');if(!p.tutor)L.push('Tutor');
  cur.orgs.forEach(o=>{if(o.on&&o.text.includes('__'))L.push((tpl(p.especie,o.k)||{}).label)});
  if(cur.imp.includes('__'))L.push('Impressão diagnóstica');return L;
}
function pdf(){
  const L=pendencias();
  if(L.length)return dialogo(`<h3>Ainda tem campos em aberto</h3><p style="margin:0">${esc(L.join(', '))}</p><p class="mut" style="margin:0">Os “__” sairão em branco no PDF.</p>`,[['Voltar e corrigir',null],['Gerar mesmo assim',()=>gerarPdf()]]);
  gerarPdf();
}
async function prepImg(i){
  let src=imgUrl(i);
  if(i.path&&!/^blob:/.test(src)){const {data,error}=await SB.storage.from('exames').download(i.path);if(!error&&data){src=URL.createObjectURL(data);URLS[i.path]=src}}
  const im=new Image();if(!/^blob:/.test(src))im.crossOrigin='anonymous';await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=src});
  const k=Math.min(1,1300/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
  const B=(i.b||100)/100,C=(i.c||100)/100;
  if(B!==1||C!==1){const d=x.getImageData(0,0,c.width,c.height),a=d.data;const lut=new Uint8ClampedArray(256);for(let v=0;v<256;v++)lut[v]=((v*B)-128)*C+128;for(let p=0;p<a.length;p+=4){a[p]=lut[a[p]];a[p+1]=lut[a[p+1]];a[p+2]=lut[a[p+2]]}x.putImageData(d,0,0)}
  return {u:c.toDataURL('image/jpeg',.88),w:c.width,h:c.height};
}
function nomeArq(){const p=cur.pac;return [p.nome,p.tutor,p.req,p.vet].filter(Boolean).join('_').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9 _-]/g,'').replace(/\s+/g,'_').toUpperCase()||'LAUDO'}
async function gerarPdf(opts={}){
  const btn=$('bPdf');const txt=b=>{if(btn){btn.disabled=!!b;btn.textContent=b||'Gerar PDF'}};txt('Gerando…');
  try{
    const jsPDF=await carregaJs();const [cab,ass,rod,wm]=await Promise.all([dataUrl('cab.jpg'),dataUrl('ass.jpg'),dataUrl('rod.jpg'),dataUrl('marca.jpg')]);
    const doc=new jsPDF({unit:'pt',format:'a4'});const PW=595.28,X=85,WD=425,TOP=92,BOT=668,FS=10,LH=12.2;
    const fundo=()=>{doc.addImage(cab,'JPEG',0,0,PW,79.98,'cab','FAST');doc.addImage(ass,'JPEG',0,669.30,PW,107.34,'ass','FAST');doc.addImage(rod,'JPEG',0,776.64,PW,65.25,'rod','FAST');if(cur.status!=='final'){doc.setFont('helvetica','bold');doc.setFontSize(8);doc.setTextColor(200,60,40);const t='PRÉVIA · LAUDO AINDA NÃO FINALIZADO';doc.text(t,PW/2-doc.getTextWidth(t)/2,86);doc.setTextColor(0,0,0);doc.setFontSize(10)}doc.addImage(wm,'JPEG',85,228.75,425,313.25,'wm','FAST')};
    fundo();let y;
    const nova=()=>{doc.addPage();fundo();y=TOP};
    const p=cur.pac;
    const fit2=(s,w)=>{while(doc.getTextWidth(s)>w&&s.length>4)s=s.slice(0,-2)+'…';return s};
    const rows=[['Nome',p.nome,'Tutor',p.tutor],['Espécie',espLabel(p.especie,p.sexo),'Requisitante',p.req],['Sexo',p.sexo==='M'?'Macho':'Fêmea','Médico(a) Veterinário(a)',p.vet],['Raça',p.raca,'Peso',p.peso],['Idade',p.idade,'Suspeita clínica',p.susp]];
    doc.setFontSize(10);y=87;
    rows.forEach(r=>{doc.setFillColor(242,242,242);doc.rect(75.5,y,222.4,14.5,'F');doc.rect(297.9,y,222.1,14.5,'F');doc.setFont('helvetica','bold');
      doc.text(fit2(r[0]+': '+(r[1]||''),210),81,y+10.5);doc.text(fit2(r[2]+': '+(r[3]||''),215),301,y+10.5);y+=16.25});
    y+=18;doc.setFont('helvetica','bold');
    [cur.titulo,fdata(cur.data)].forEach(s=>{const w=doc.getTextWidth(s);doc.text(s,PW/2-w/2,y);doc.setLineWidth(.6);doc.line(PW/2-w/2,y+1.5,PW/2+w/2,y+1.5);y+=LH});
    if(cur.status==='final'&&cur.numero){doc.setFont('helvetica','normal');doc.setFontSize(8);const t='Laudo nº '+cur.numero+' · Código de verificação '+cur.codigo+' · laudos-catherine-bicca.vercel.app/?v='+cur.codigo;doc.text(t,PW/2-doc.getTextWidth(t)/2,y);y+=10;
      if(cur.retificado){doc.setFont('helvetica','bold');const r='Laudo retificado em '+new Date(cur.retificado).toLocaleDateString('pt-BR')+' (substitui a versão anterior)';doc.text(r,PW/2-doc.getTextWidth(r)/2,y);y+=10}doc.setFontSize(10)}
    y+=LH;
    const limpa=s=>s.replace(/__/g,'   ');
    function rich(segs,o={}){
      const ind=o.ind||0,hang=o.hang||0;doc.setFontSize(FS);
      const words=[];segs.forEach(sg=>{doc.setFont('helvetica',sg.b?'bold':'normal');limpa(sg.t).split(/\s+/).filter(Boolean).forEach(w=>words.push({w,b:sg.b,wd:doc.getTextWidth(w)}))});
      doc.setFont('helvetica','normal');const sp=doc.getTextWidth(' ');
      const lines=[];let ln=[],lw=0;
      words.forEach(w=>{const max=WD-(lines.length===0?ind:hang);const nw=lw+(ln.length?sp:0)+w.wd;if(ln.length&&nw>max){lines.push(ln);ln=[w];lw=w.wd}else{ln.push(w);lw=nw}});
      if(ln.length)lines.push(ln);
      lines.forEach((l,li)=>{if(y>BOT)nova();const x0=X+(li===0?ind:hang),max=WD-(li===0?ind:hang);
        const tot=l.reduce((s,w)=>s+w.wd,0);const last=li===lines.length-1;const gap=(!last&&l.length>1&&o.just!==false)?(max-tot)/(l.length-1):sp;
        let x=x0;l.forEach(w=>{doc.setFont('helvetica',w.b?'bold':'normal');doc.text(w.w,x,y);x+=w.wd+gap});y+=LH});
    }
    blocos().forEach(b=>{
      if(b.tgi){const R=cur.tgi.filter(r=>r.v.trim());const h=(R.length+1)*12+6;if(y+h>BOT+10)nova();
        doc.setFillColor(232,232,232);doc.rect(X,y-10,WD,h,'F');const cx=[X+3,X+145,X+283];
        const cell=(s,x,b,u)=>{doc.setFont('helvetica',b?'bold':'normal');const t=fit2(s,135);doc.text(t,x,y);if(u){const w=doc.getTextWidth(t);doc.setLineWidth(.5);doc.line(x,y+1.3,x+w,y+1.3)}};
        ['Segmento Gastrointestinal','Medidas Ultrassom','Valor de Referência'].forEach((s,i)=>cell(s,cx[i],1,1));y+=12;
        R.forEach(r=>{cell(r.s,cx[0],1,1);cell(r.v,cx[1]);cell(r.r,cx[2]);y+=12});y+=LH;return}
      if(b.cont)y-=LH;
      if(y+LH*2>BOT)nova();
      rich(b.lab?[{t:b.lab,b:1},{t:b.txt}]:[{t:b.txt}]);y+=LH;
    });
    if(y+LH*3>BOT)nova();
    rich([{t:'Impressão Diagnóstica:',b:1}]);y+=LH*.5;
    impLinhas().forEach(l=>{if(y+LH>BOT)nova();doc.setFont('helvetica','normal');doc.text('•',X,y);rich(l.b?[{t:l.b,b:1},{t:l.t}]:[{t:l.t}],{ind:36,hang:0,just:false})});
    if(cur.refs.trim()){y+=LH;if(y+LH*3>BOT)nova();rich([{t:'Referências:',b:1}]);cur.refs.split('\n').filter(s=>s.trim()).forEach(s=>rich([{t:s}],{just:false}))}
    const ims=cur.imgs.filter(i=>i.on);
    for(let k=0;k<ims.length;k++){
      if(k%8===0){doc.addPage();fundo()}
      txt(`Imagens ${k+1}/${ims.length}…`);
      const q=k%8,cx=q<4?85.05:315.35,cy=[92,236,380,524][q%4],BW=194.9,BH=140;
      try{const r=await prepImg(ims[k]);const s=Math.min(BW/r.w,BH/r.h),w=r.w*s,h=r.h*s;const ix=cx+(BW-w)/2,iy=cy+(BH-h)/2;doc.addImage(r.u,'JPEG',ix,iy,w,h,undefined,'FAST');
        if(cur.sigPdf&&ims[k].sig){doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setFillColor(1,59,79);const tw=doc.getTextWidth(ims[k].sig)+8;doc.rect(ix,iy,tw,13,'F');doc.setTextColor(255,255,255);doc.text(ims[k].sig,ix+4,iy+9.5);doc.setTextColor(0,0,0)}}
      catch(e){toast('Uma imagem não pôde entrar no PDF.')}
    }
    const nome=nomeArq();
    const blob=doc.output('blob');
    if(opts.baixar!==false){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome+'.pdf';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)}
    let salvo=null;try{const path=cur.id+'/laudo.pdf';const {error}=await SB.storage.from('exames').upload(path,blob,{upsert:true,contentType:'application/pdf'});if(!error){salvo=path;cur.pdf={path,em:Date.now(),por:ME,status:cur.status,numero:cur.numero||null};if(!somenteLeitura())marcar()}}catch(e){}
    if(opts.baixar!==false)toast('PDF gerado e guardado no laudo.');
    txt('');return salvo;
  }catch(e){toast(e.message||'Erro ao gerar o PDF',5000)}
  txt('');
}

/* ===================== diálogos ===================== */
function dialogo(html,botoes){
  $('dlgBox').innerHTML=html+`<div class="row">${botoes.map((b,i)=>`<button class="btn ${i===botoes.length-1?'pri':'ghost'}" data-b="${i}">${esc(b[0])}</button>`).join('')}</div>`;
  $('dlg').classList.remove('hide');
  $('dlgBox').querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>{const f=botoes[+el.dataset.b][1];$('dlg').classList.add('hide');f&&f()});
}
function confirmar(msg,ok,f){dialogo(`<h3>${esc(msg)}</h3>`,[['Cancelar',null],[ok,f]])}
$('dlg').addEventListener('click',e=>{if(e.target.id==='dlg')$('dlg').classList.add('hide')});
function escolherEspecie(titulo,cb){
  let esp='canina',sx='M';
  dialogo(`<h3>${esc(titulo)}</h3><div class="opt" id="oE"><button data-v="canina" class="on">Cão</button><button data-v="felina">Gato</button></div><div class="opt" id="oS"><button data-v="M" class="on">Macho</button><button data-v="F">Fêmea</button></div><p class="mut" style="margin:0">O modelo dos órgãos muda conforme espécie e sexo.</p>`,[['Cancelar',null],['Continuar',()=>cb(esp,sx)]]);
  const g=(id,set)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));set(b.dataset.v)};
  g('oE',v=>esp=v);g('oS',v=>sx=v);
}

/* ===================== eventos ===================== */
$('bNovo').onclick=()=>escolherEspecie('Novo laudo',(e,s)=>{cur=novoLaudo(e,s);vk=0;aberto=cur.orgs[0].k;LISTA.push(JSON.parse(JSON.stringify(cur)));tab='pac';mostrar('edit');marcar()});
$('bVoltar').onclick=async()=>{clearTimeout(saveT);await flush();mostrar('lista')};
$('steps').onclick=e=>{const b=e.target.closest('button');if(b)irPara(b.dataset.t)};
$('eStatus').onchange=e=>{cur.status=e.target.value;marcar()};
$('bPdfM').onclick=pdf;
$('bMais').onclick=e=>{e.stopPropagation();$('pop').classList.toggle('hide')};
addEventListener('click',()=>{$('pop').classList.add('hide');$('popC').classList.add('hide')});
$('bConta').onclick=e=>{e.stopPropagation();$('popC').classList.toggle('hide')};
$('bHist').onclick=historico;$('bEquipe').onclick=equipe;$('bSenha').onclick=novaSenha;
$('bSair').onclick=async()=>{clearTimeout(saveT);await flush();await SB.auth.signOut();location.reload()};
$('bDup').onclick=()=>{const n=JSON.parse(JSON.stringify(cur));n.id=uid();n.pac.nome='';n.imgs=[];n.status='rascunho';n.data=hoje();n.criado=Date.now();cur=n;vk=0;LISTA.push(JSON.parse(JSON.stringify(n)));tab='pac';mostrar('edit');marcar();toast('Laudo duplicado sem as imagens. Preencha o novo paciente.')};
$('bDel').onclick=()=>confirmar('Excluir este laudo? Não dá para desfazer.','Excluir',async()=>{const id=cur.id;clearTimeout(saveT);dirty=false;try{await apagarDoc(id);LISTA=LISTA.filter(x=>x.id!==id);mostrar('lista');toast('Laudo excluído.')}catch(e){toast('Não foi possível excluir.')}});
$('bModelo').onclick=()=>escolherEspecie('Recarregar modelo dos órgãos',(e,s)=>confirmar('Isso troca todo o texto dos órgãos pelo modelo normal. Continuar?','Recarregar',()=>{const n=novoLaudo(e,s);cur.pac.especie=e;cur.pac.sexo=s;cur.orgs=n.orgs;cur.tgi=n.tgi;cur.refs=n.refs;cur.impAuto=true;cur.imp=gerarImpDe(cur);aberto=n.orgs[0].k;titulo();irPara('ana');marcar()}));
$('q').oninput=e=>{busca=e.target.value;renderLista()};
$('fStatus').onclick=e=>{const b=e.target.closest('button');if(!b)return;filtro=b.dataset.s;$('fStatus').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));renderLista()};
addEventListener('beforeunload',()=>{if(dirty)flush()});

/* ===================== presença, tempo real, equipe, histórico ===================== */
function presenca(){sairPresenca();if(!cur||!ME)return;pres=SB.channel('laudo-'+cur.id,{config:{presence:{key:ME}}});
  pres.on('presence',{event:'sync'},()=>{const st=pres.presenceState();const outros=Object.keys(st).filter(k=>k!==ME).map(k=>(PERFIS[k]||{}).nome||(PERFIS[k]||{}).email||'alguém');$('ePres').textContent=outros.length?'· também aberto por '+outros.join(', '):''})
   .subscribe(s=>{if(s==='SUBSCRIBED')pres.track({em:Date.now()})})}
function sairPresenca(){if(pres){SB.removeChannel(pres);pres=null}$('ePres').textContent=''}
async function carregarLista(){const {data,error}=await SB.from('laudos').select('*').order('atualizado_em',{ascending:false}).limit(500);if(error){toast('Não consegui carregar os laudos: '+error.message,6000);return}LISTA=data.map(deLinha);if(!cur)renderLista()}
function tempoReal(){SB.channel('laudos-lista').on('postgres_changes',{event:'*',schema:'public',table:'laudos'},pl=>{
  if(pl.eventType==='DELETE'){LISTA=LISTA.filter(x=>x.id!==pl.old.id);if(!cur)renderLista();return}
  const n=deLinha(pl.new);const i=LISTA.findIndex(x=>x.id===n.id);if(i>=0)LISTA[i]=n;else LISTA.push(n);
  if(cur&&cur.id===n.id&&n.por!==ME&&n.atualizado>(cur.atualizado||0)&&!dirty&&!writing){const f=document.activeElement;if(!f||f===document.body||!$('pane').contains(f))aplicarRemoto(n);else pendRemoto=n}
  if(!cur)renderLista()}).subscribe()}
async function aplicarRemoto(n){const k=vk,t=tab;cur=JSON.parse(JSON.stringify(n));cur.imgs=cur.imgs||[];await assinar(cur.imgs);vk=Math.min(k,Math.max(0,cur.imgs.length-1));tab=t;$('eStatus').value=cur.status;titulo();renderTab();toast('Atualizado com as mudanças de '+(((PERFIS[n.por]||{}).nome)||'outra pessoa')+'.');pendRemoto=null}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pendRemoto&&cur&&pendRemoto.id===cur.id&&!dirty&&!$('pane').contains(document.activeElement))aplicarRemoto(pendRemoto)},400));

const PL={admin:'Veterinária (admin)',assistente:'Laudista assistente',pendente:'Sem acesso'};
async function equipe(){
  const [{data:ps},{data:cs}]=await Promise.all([SB.from('perfis').select('*').order('criado_em'),SB.from('convites').select('*').order('criado_em')]);
  (ps||[]).forEach(x=>PERFIS[x.id]=x);
  dialogo(`<h3>Equipe e convites</h3>
   <div style="display:grid;gap:8px">${(ps||[]).map(p=>`<div class="orow" style="border-bottom:1px solid var(--line);padding-bottom:6px"><div><b>${esc(p.nome||'—')}</b><br><span class="mut">${esc(p.email)}</span></div>${p.id===ME?`<span class="mut">${PL[p.papel]}</span>`:`<select data-pp="${esc(p.id)}" style="min-height:40px;border-radius:8px;border:1px solid var(--line);background:var(--field)">${Object.keys(PL).map(k=>`<option value="${k}"${p.papel===k?' selected':''}>${PL[k]}</option>`).join('')}</select>`}</div>`).join('')}</div>
   <h3 style="font-size:17px">Convidar por e-mail</h3>
   <div class="orow"><input id="cvE" type="email" placeholder="email@exemplo.com" aria-label="E-mail do convite" style="flex:1 1 200px;min-height:44px;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:var(--field);font-size:16px"><select id="cvP" aria-label="Papel" style="min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--field)"><option value="assistente">Laudista</option><option value="admin">Admin</option></select><button class="btn dark" id="cvOk" type="button">Convidar</button></div>
   <div class="mut">${(cs||[]).map(c=>`<div class="orow"><span>${esc(c.email)} · ${c.papel==='admin'?'Admin':'Laudista'}</span>${c.email==='vetcatherinebicca@gmail.com'?'':`<button class="lnk" data-cx="${esc(c.email)}">remover</button>`}</div>`).join('')||'Nenhum convite.'}</div>
   <p class="mut" style="margin:0">A pessoa convidada cria a conta com esse mesmo e-mail na tela de entrada e já entra com acesso. Quem criar conta sem convite aparece como “Sem acesso” até você liberar aqui.</p>`,[['Fechar',null]]);
  const box=$('dlgBox');
  box.querySelectorAll('[data-pp]').forEach(sl=>sl.onchange=async()=>{const {error}=await SB.from('perfis').update({papel:sl.value}).eq('id',sl.dataset.pp);toast(error?error.message:'Acesso atualizado.')});
  $('cvOk').onclick=async()=>{const em=$('cvE').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(em))return toast('Digite um e-mail válido.');const {error}=await SB.from('convites').upsert({email:em,papel:$('cvP').value});if(error)return toast(error.message);toast('Convite salvo. Avise a pessoa para criar a conta com '+em+'.',5000);equipe()};
  box.querySelectorAll('[data-cx]').forEach(b=>b.onclick=async()=>{await SB.from('convites').delete().eq('email',b.dataset.cx);equipe()});
}
async function historico(){
  if(!cur)return;clearTimeout(saveT);await flush();
  const {data:vs,error}=await SB.from('laudo_versoes').select('id,status,autor,em,dados').eq('laudo_id',cur.id).order('em',{ascending:false}).limit(30);
  if(error)return toast(error.message);
  const pdfH=cur.pdf?`<div class="orow"><span>Último PDF: ${new Date(cur.pdf.em).toLocaleString('pt-BR')}</span><button class="btn ghost" id="hPdf" type="button">Baixar</button></div>`:'<p class="mut" style="margin:0">Nenhum PDF gerado ainda.</p>';
  dialogo(`<h3>Histórico</h3>${pdfH}<p class="mut" style="margin:0">Uma versão é guardada a cada mudança de status e, durante a edição, a cada 10 minutos.</p>
   <div style="display:grid;gap:6px">${(vs||[]).map((v,i)=>`<div class="orow" style="border-bottom:1px solid var(--line);padding-bottom:6px"><span>${new Date(v.em).toLocaleString('pt-BR')} · ${esc(STL[v.status]||v.status)}<br><span class="mut">${esc(((PERFIS[v.autor]||{}).nome)||((PERFIS[v.autor]||{}).email)||'')}</span></span>${somenteLeitura()||i===0?'':`<button class="lnk" data-hv="${i}">restaurar</button>`}</div>`).join('')||'<span class="mut">Nenhuma versão ainda.</span>'}</div>`,[['Fechar',null]]);
  const b=$('hPdf');if(b)b.onclick=async()=>{const {data,error}=await SB.storage.from('exames').createSignedUrl(cur.pdf.path,600,{download:nomeArq()+'.pdf'});if(data)location.href=data.signedUrl;else toast(error?error.message:'PDF não encontrado.')};
  $('dlgBox').querySelectorAll('[data-hv]').forEach(x=>x.onclick=()=>{const v=vs[+x.dataset.hv];$('dlg').classList.add('hide');
    confirmar('Restaurar a versão de '+new Date(v.em).toLocaleString('pt-BR')+'?','Restaurar',async()=>{const st=cur.status==='final'?'revisao':cur.status;const at=cur.atualizado;cur={...JSON.parse(JSON.stringify(v.dados)),id:cur.id,status:st,atualizado:at};cur.imgs=cur.imgs||[];await assinar(cur.imgs);vk=0;$('eStatus').value=cur.status;titulo();renderTab();marcar();toast('Versão restaurada.')})});
}
function novaSenha(){dialogo(`<h3>Nova senha</h3><label class="f">Nova senha (mínimo 6 caracteres)<input type="password" id="nsP" autocomplete="new-password"></label>`,[['Cancelar',null],['Salvar',async()=>{const v=$('nsP').value;if(v.length<6)return toast('A senha precisa ter pelo menos 6 caracteres.');const {error}=await SB.auth.updateUser({password:v});toast(error?traduz(error.message):'Senha alterada.')}]])}

/* ===================== login e início ===================== */
function traduz(m=''){if(/invalid login/i.test(m))return'E-mail ou senha incorretos.';if(/not confirmed/i.test(m))return'Confirme seu e-mail antes de entrar (veja a caixa de entrada e o spam).';if(/already registered/i.test(m))return'Esse e-mail já tem conta. Use “Entrar”.';if(/rate limit|too many/i.test(m))return'Muitas tentativas. Aguarde alguns minutos e tente de novo.';if(/should be different/i.test(m))return'A nova senha precisa ser diferente da atual.';if(/at least 6/i.test(m))return'A senha precisa ter pelo menos 6 caracteres.';return m||'Algo deu errado. Tente de novo.'}
let modoLogin='entrar',entrando=false;
function telaLogin(m){modoLogin=m||'entrar';['vLista','vEdit'].forEach(i=>$(i).classList.add('hide'));$('bNovo').classList.add('hide');$('mConta').classList.add('hide');$('vLogin').classList.remove('hide');
  const cad=modoLogin==='criar',esq=modoLogin==='esqueci';
  $('lTit').textContent=cad?'Criar conta':esq?'Recuperar senha':'Entrar';$('lNomeW').classList.toggle('hide',!cad);$('lSenhaW').classList.toggle('hide',esq);
  $('lOk').textContent=cad?'Criar conta':esq?'Enviar link':'Entrar';$('lTroca').textContent=cad||esq?'Já tenho conta: entrar':'Primeiro acesso? Criar conta';$('lEsq').classList.toggle('hide',esq);$('lMsg').textContent='';$('lSenha').autocomplete=cad?'new-password':'current-password'}
$('lTroca').onclick=()=>telaLogin(modoLogin==='entrar'?'criar':'entrar');
$('lEsq').onclick=()=>telaLogin('esqueci');
$('fLogin').onsubmit=async e=>{e.preventDefault();const em=$('lEmail').value.trim(),pw=$('lSenha').value,msg=$('lMsg');const volta=location.origin+location.pathname;
  $('lOk').disabled=true;msg.textContent='Aguarde…';
  try{let r;
    if(modoLogin==='entrar'){r=await SB.auth.signInWithPassword({email:em,password:pw});if(r.error)throw r.error;msg.textContent=''}
    else if(modoLogin==='criar'){if(pw.length<6)throw new Error('A senha precisa ter pelo menos 6 caracteres.');r=await SB.auth.signUp({email:em,password:pw,options:{data:{nome:$('lNome').value.trim()},emailRedirectTo:volta}});if(r.error)throw r.error;msg.textContent=r.data.session?'':'Conta criada! Abra o e-mail que enviamos para '+em+' e confirme o endereço. Depois é só entrar aqui com sua senha.'}
    else{r=await SB.auth.resetPasswordForEmail(em,{redirectTo:volta});if(r.error)throw r.error;msg.textContent='Se esse e-mail tiver conta, enviamos um link para criar uma nova senha.'}
  }catch(err){msg.textContent=traduz(err.message)}
  $('lOk').disabled=false};
async function entrar(session){
  ME=session.user.id;
  const {data:p,error}=await SB.from('perfis').select('*').eq('id',ME).single();
  if(error||!p){telaLogin();$('lMsg').textContent='Não consegui carregar seu perfil. Recarregue a página.';return}
  PERFIL=p;ADMIN=p.papel==='admin';
  $('who').textContent=(p.nome||p.email)+' · '+(ADMIN?'Veterinária responsável':p.papel==='assistente'?'Laudista assistente':'Acesso pendente');
  $('mConta').classList.remove('hide');$('bConta').textContent=((p.nome||p.email).split(/[ @]/)[0])+' ▾';$('bEquipe').classList.toggle('hide',!ADMIN);
  if(p.papel==='pendente'){['vLista','vEdit'].forEach(i=>$(i).classList.add('hide'));$('bNovo').classList.add('hide');$('vLogin').classList.remove('hide');
    $('fLogin').innerHTML=`<h2>Acesso pendente</h2><p>Sua conta (${esc(p.email)}) foi criada, mas ainda não foi liberada.</p><p class="mut">Peça para a Dra. Catherine adicionar seu e-mail em “Equipe e convites”. Depois recarregue esta página.</p><button class="btn pri" type="button" id="rl">Recarregar</button>`;$('rl').onclick=()=>location.reload();return}
  $('vLogin').classList.add('hide');
  const {data:ps}=await SB.from('perfis').select('id,nome,email,papel');PERFIS={};(ps||[]).forEach(x=>PERFIS[x.id]=x);
  mostrar('lista');await carregarLista();tempoReal();carregarAgenda();
}
SB.auth.onAuthStateChange((ev,session)=>{
  if(ev==='PASSWORD_RECOVERY'){setTimeout(novaSenha,0);return}
  if(ev==='SIGNED_OUT'){location.reload();return}
  if(session&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION')){if(!PERFIL&&!entrando){entrando=true;setTimeout(()=>entrar(session).finally(()=>entrando=false),0)}}
  else if(ev==='INITIAL_SESSION'&&!session)telaLogin();
});

