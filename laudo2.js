/* ===================== Regras do laudo (decisões de 19/12) ===================== */
const MAX_IMGS=16,VALIDADE_LINK_DIAS=30;
const VERIF=new URLSearchParams(location.search).get('v');

/* ---------- verificação pública do laudo (?v=CODIGO), sem login ---------- */
if(VERIF){
  const _tl=telaLogin;telaLogin=function(m){if(!VERIF)_tl(m)};
  const _en=entrar;entrar=async function(s){if(!VERIF)return _en(s)};
  ['vLista','vEdit','vLogin','mods'].forEach(i=>$(i).classList.add('hide'));$('bNovo').classList.add('hide');
  const m=document.createElement('main');m.id='vVerif';document.body.insertBefore(m,$('vLista'));
  m.innerHTML='<div class="card" style="max-width:520px;margin:30px auto"><h2 style="font-size:26px">Verificação de laudo</h2><p class="mut">Consultando o código…</p></div>';
  (async()=>{const {data,error}=await SB.rpc('verificar_laudo',{p_codigo:VERIF});const r=data&&data[0];
    const box=m.querySelector('.card');
    if(error||!r){box.innerHTML='<h2 style="font-size:26px">Código não encontrado</h2><p>Não existe laudo com o código <b>'+esc(VERIF)+'</b>. Confira se digitou igual ao que está no PDF.</p>';return}
    box.innerHTML=`<h2 style="font-size:26px">${r.valido?'Laudo válido':'Laudo em revisão'}</h2>
     <p>${r.valido?'Este laudo foi emitido e assinado pela Dra. Catherine Bicca Fragoso.':'Este laudo foi reaberto para correção. Aguarde a versão retificada.'}</p>
     <div class="fl" style="margin-top:10px">${[['Número',r.numero],['Paciente',r.paciente],['Tutor',r.tutor],['Data do exame',fdata(r.data_exame)],['Finalizado em',r.finalizado_em?new Date(r.finalizado_em).toLocaleString('pt-BR'):''],['Retificado em',r.retificado_em?new Date(r.retificado_em).toLocaleString('pt-BR'):'']].filter(x=>x[1]).map(([a,b])=>`<div class="fr"><span class="mut">${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>`})();
}

/* ---------- status: quem pode o quê ---------- */
const _mostrar=mostrar;
mostrar=function(v){_mostrar(v);if(v!=='edit'||!cur)return;const s=$('eStatus');
  s.querySelector('[value=devolvido]').disabled=!ADMIN&&cur.status!=='devolvido';
  s.querySelector('[value=final]').disabled=!ADMIN;
  avisoAnterior();
};
function bloqueiosFinalizar(){
  const p=pendencias();const org=p.filter(x=>!/^(Nome do paciente|Tutor|Impressão diagnóstica)$/.test(x));const L=p.filter(x=>!org.includes(x));if(org.length)L.push('Medidas ou trechos “__” em: '+org.join(', '));const ims=cur.imgs.filter(i=>i.on);
  if(ims.some(i=>!(i.sig||'').trim()))L.push(ims.filter(i=>!(i.sig||'').trim()).length+' imagem(ns) do PDF sem sigla');
  if(ims.length>MAX_IMGS)L.push(ims.length+' imagens marcadas para o PDF (máximo '+MAX_IMGS+')');
  return L;
}
$('eStatus').onchange=async e=>{
  const novo=e.target.value,ant=cur.status;
  if(novo==='final'){
    const L=bloqueiosFinalizar();
    if(L.length){e.target.value=ant;return dialogo(`<h3>Ainda não dá para finalizar</h3><ul style="margin:0;padding-left:20px">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="mut" style="margin:0">Corrija esses pontos e finalize de novo.</p>`,[['Entendi',null]])}
    cur.status='final';cur.notaRev='';marcar();clearTimeout(saveT);await flush();
    if(cur.status==='final'&&cur.numero)toast('Laudo nº '+cur.numero+' finalizado.');
    criarAtendimentoAvulso();roAplicar();titulo();
    if(tab==='pdf')tPdf();return}
  if(novo==='devolvido'){
    e.target.value=ant;
    return dialogo(`<h3>Devolver para a laudista</h3><label class="f">O que precisa ajustar (aparece no topo do laudo)<textarea id="dvN" rows="4">${esc(cur.notaRev||'')}</textarea></label><p class="mut" style="margin:0">Você também pode deixar uma nota em cada órgão, na análise.</p>`,[['Cancelar',null],['Devolver',()=>{cur.notaRev=$('dvN').value.trim();cur.status='devolvido';$('eStatus').value='devolvido';marcar();renderTab();toast('Laudo devolvido para ajuste.')}]]);
  }
  cur.status=novo;marcar();renderTab();
};

/* ---------- notas de revisão ---------- */
const _roAplicar=roAplicar;
roAplicar=function(){_roAplicar();const old=$('dvBan');if(old)old.remove();
  if(cur&&cur.status==='devolvido'&&(cur.notaRev||cur.orgs.some(o=>o.nota))){const b=document.createElement('div');b.id='dvBan';b.className='alerta';
    const n=cur.orgs.filter(o=>o.nota).length;
    b.innerHTML=`<b>Devolvido para ajuste</b><span>${esc(cur.notaRev||'Veja as notas nos órgãos.')}${n?' · '+n+' órgão(s) com nota':''}</span>${!ADMIN?'<span>Depois de ajustar, mude o status para <b>Em revisão</b>.</span>':''}`;
    (tab==='ana'&&$('aR')?$('aR'):$('pane')).prepend(b)}
};
const _cardOrg=cardOrg;
cardOrg=function(o){let h=_cardOrg(o);if(!h)return h;
  const ver=cur.status==='revisao'||cur.status==='devolvido'||o.nota;
  let extra='';
  if(ADMIN&&ver)extra+=`<label class="f nota">Nota de revisão para a laudista<textarea data-a="nota" rows="2" placeholder="Opcional">${esc(o.nota||'')}</textarea></label>`;
  else if(o.nota)extra+=`<div class="nota-v"><b>Nota da revisão:</b> ${esc(o.nota)}</div>`;
  const ant=anteriorOrg(o);if(ant)extra+=ant;
  if(extra)h=h.replace('<div class="ob">','<div class="ob">'+extra);
  if(o.nota)h=h.replace('<span class="chev">','<span class="pz vnc" style="margin:0">nota</span><span class="chev">');
  return h};
const _inputOrg=inputOrg;
inputOrg=function(e){const el=e.target;if(el.dataset.a==='nota'){const c=el.closest('.oc');const o=cur.orgs.find(x=>x.k===c.dataset.k);o.nota=el.value;auto(el);marcar();return}return _inputOrg(e)};

/* ---------- exame de controle: laudo anterior do mesmo paciente ---------- */
function laudoAnterior(){
  if(!cur||!cur.pac.nome)return null;const n=cur.pac.nome.trim().toLowerCase(),t=(cur.pac.tutor||'').trim().toLowerCase();
  return LISTA.filter(d=>d.id!==cur.id&&d.status==='final'&&(d.pac?.nome||'').trim().toLowerCase()===n&&(d.pac?.tutor||'').trim().toLowerCase()===t&&(d.data||'')<=(cur.data||'9'))
    .sort((a,b)=>(b.data||'').localeCompare(a.data||''))[0]||null;
}
function anteriorOrg(o){const d=laudoAnterior();if(!d)return'';const po=(d.orgs||[]).find(x=>x.k===o.k);if(!po||!po.on)return'';
  const t=tpl(cur.pac.especie,o.k);const ms=(t&&t.ms||[]).map(m=>{const r=po.text.match(m.re);return r&&r[2]!=='__'?m.label+' '+r[2]+'cm':''}).filter(Boolean);
  return `<details class="ant"><summary>Exame anterior · ${esc(fdata(d.data))}${ms.length?' · '+esc(ms.join(' · ')):''}</summary><p>${esc(po.text)}</p></details>`}
function avisoAnterior(){const d=laudoAnterior();const e=$('eAnt');if(e)e.remove();if(!d)return;
  const s=document.createElement('span');s.id='eAnt';s.className='pz ok';s.style.marginLeft='6px';s.textContent='Controle: laudo anterior de '+fdata(d.data)+(d.numero?' (nº '+d.numero+')':'');$('eSub').after(s)}

/* ---------- laudo avulso: cria atendimento e cobrança ao finalizar ---------- */
async function criarAtendimentoAvulso(){
  if(!ADMIN||!cur||cur.status!=='final')return;
  if(AGS.some(a=>a.laudo_id===cur.id)||cur.agId)return;
  const {data:ja}=await SB.from('agendamentos').select('id').eq('laudo_id',cur.id);if(ja&&ja.length)return;
  const p=cur.pac;
  try{
    let tut=null;if(p.tutor){tut=TUT.find(x=>x.nome.toLowerCase()===p.tutor.trim().toLowerCase());if(!tut){const r=await SB.from('tutores').insert({nome:p.tutor.trim()}).select().single();if(r.error)throw r.error;tut=r.data;TUT.push(tut)}}
    let pac=null;if(p.nome){pac=PAC.find(x=>x.nome.toLowerCase()===p.nome.trim().toLowerCase()&&x.tutor_id===(tut&&tut.id));
      if(!pac){const r=await SB.from('pacientes').insert({nome:p.nome.trim(),especie:p.especie,sexo:p.sexo,raca:p.raca||'SRD',tutor_id:tut?tut.id:null}).select().single();if(r.error)throw r.error;pac=r.data;PAC.push(pac)}}
    const dom=/domic/i.test(p.req||'');
    let cli=null;if(!dom&&p.req){cli=CLIN.find(x=>x.nome.toLowerCase()===p.req.trim().toLowerCase());if(!cli){const r=await SB.from('clinicas').insert({nome:p.req.trim()}).select().single();if(!r.error){cli=r.data;CLIN.push(cli)}}}
    const [y,m,d]=(cur.data||hoje()).split('-').map(Number);
    const row={inicio:new Date(y,m-1,d,9,0).toISOString(),local_tipo:dom?'domicilio':'clinica',clinica_id:cli?cli.id:null,tutor_id:tut?tut.id:null,paciente_id:pac?pac.id:null,
      vet_requisitante:p.vet||'',suspeita:p.susp||'',pagador:cli?'clinica':'tutor',status:'realizado',laudo_id:cur.id,obs:'Criado automaticamente a partir do laudo avulso'};
    const r=await SB.from('agendamentos').insert(row).select().single();if(r.error)throw r.error;
    AGS.push(r.data);cur.agId=r.data.id;marcar();
    toast('Atendimento e cobrança criados para este laudo avulso. Confira o valor no Financeiro.',6000);
  }catch(e){toast('Não consegui criar o atendimento automático: '+(e.message||e),6000)}
}

/* ---------- envio do laudo: link pronto para WhatsApp ou e-mail ---------- */
function contatos(){
  const ag=AGS.find(a=>a.laudo_id===cur.id)||AGS.find(a=>a.id===cur.agId);
  const tut=(ag&&porId(TUT,ag.tutor_id))||TUT.find(x=>x.nome.toLowerCase()===(cur.pac.tutor||'').trim().toLowerCase())||null;
  const cli=(ag&&porId(CLIN,ag.clinica_id))||CLIN.find(x=>x.nome.toLowerCase()===(cur.pac.req||'').trim().toLowerCase())||null;
  return {tut,cli};
}
async function enviarLaudo(){
  if(!cur)return;
  if(cur.status!=='final')return dialogo('<h3>Finalize antes de enviar</h3><p style="margin:0">Só laudos finalizados podem ser enviados. Assim o PDF sai com número e código de verificação.</p>',[['Entendi',null]]);
  clearTimeout(saveT);await flush();
  let path=cur.pdf&&cur.pdf.status==='final'&&cur.pdf.em>=(Date.parse(cur.retificado||cur.finEm||0)||0)?cur.pdf.path:null;
  if(!path){toast('Gerando o PDF final…');path=await gerarPdf({baixar:false});if(!path)return toast('Não consegui gerar o PDF.',5000)}
  const {data,error}=await SB.storage.from('exames').createSignedUrl(path,VALIDADE_LINK_DIAS*86400,{download:nomeArq()+'.pdf'});
  if(error||!data)return toast('Não consegui criar o link: '+(error?error.message:''),5000);
  const link=data.signedUrl,{tut,cli}=contatos(),p=cur.pac;
  const msg=`Olá! Segue o laudo de ultrassonografia ${p.nome?'do(a) '+p.nome+' ':''}(exame de ${fdata(cur.data)}${cur.numero?', laudo nº '+cur.numero:''}):\n${link}\n\nO link vale por ${VALIDADE_LINK_DIAS} dias. Código de verificação: ${cur.codigo||''}\n\nDra. Catherine Bicca Fragoso`;
  const linha=(id,nome,tel,mail)=>`<div class="card" style="margin:0"><b>${esc(nome)}</b>
    <div class="g2" style="margin-top:8px"><label class="f">WhatsApp<input id="${id}T" type="tel" value="${esc(tel||'')}"></label><label class="f">E-mail<input id="${id}M" type="email" value="${esc(mail||'')}"></label></div>
    <div class="next" style="margin-top:8px"><a class="btn pri" id="${id}W" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" id="${id}E">E-mail</a></div></div>`;
  dialogo(`<h3>Enviar laudo</h3><p class="mut" style="margin:0">Os botões abrem a conversa com a mensagem e o link prontos. Você só confere e envia.</p>
    ${linha('dT','Tutor'+(p.tutor?' · '+p.tutor:''),tut&&tut.telefone,tut&&tut.email)}
    ${p.req&&!/domic/i.test(p.req)?linha('dC','Clínica · '+p.req,cli&&cli.telefone,cli&&cli.email):''}
    <label class="f">Mensagem<textarea id="dMsg" rows="7">${esc(msg)}</textarea></label>
    <button class="btn ghost" id="dCopy" type="button">Copiar mensagem</button>
    ${(cur.envios||[]).length?`<p class="mut" style="margin:0">Já enviado: ${cur.envios.map(x=>esc(x.para+' por '+x.canal+' em '+new Date(x.em).toLocaleString('pt-BR'))).join('; ')}</p>`:''}`,[['Fechar',null]]);
  const prep=(id,rot,reg)=>{const w=$(id+'W');if(!w)return;
    const upd=()=>{const t=fone($(id+'T').value).replace(/^55/,''),m=$(id+'M').value.trim(),tx=$('dMsg').value;
      w.href=t?'https://wa.me/55'+t+'?text='+encodeURIComponent(tx):'#';w.classList.toggle('dis',!t);
      $(id+'E').href=m?'mailto:'+m+'?subject='+encodeURIComponent('Laudo de ultrassonografia'+(p.nome?' · '+p.nome:''))+'&body='+encodeURIComponent(tx):'#';$(id+'E').classList.toggle('dis',!m)};
    [id+'T',id+'M','dMsg'].forEach(i=>$(i).addEventListener('input',upd));upd();
    const salvaCad=async()=>{if(!reg||!reg.id)return;const up={};const t=$(id+'T').value.trim(),m=$(id+'M').value.trim();if(t&&t!==reg.telefone)up.telefone=t;if(m&&m!==reg.email)up.email=m;
      if(Object.keys(up).length){await SB.from(reg===tut?'tutores':'clinicas').update(up).eq('id',reg.id);Object.assign(reg,up)}};
    const log=canal=>{cur.envios=[...(cur.envios||[]),{canal,para:rot,em:Date.now()}];marcar();salvaCad()};
    w.addEventListener('click',e=>{if(w.classList.contains('dis')){e.preventDefault();toast('Preencha o WhatsApp.');return}log('WhatsApp')});
    $(id+'E').addEventListener('click',e=>{if($(id+'E').classList.contains('dis')){e.preventDefault();toast('Preencha o e-mail.');return}log('e-mail')});
  };
  prep('dT','tutor',tut);prep('dC','clínica',cli);
  $('dCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('dMsg').value);toast('Mensagem copiada.')}catch(_){toast('Selecione o texto e copie.')}};
}
const _tPdf=tPdf;
tPdf=function(){_tPdf();const nx=$('bPdf')&&$('bPdf').parentElement;if(!nx)return;
  const b=document.createElement('button');b.className='btn dark';b.id='bEnv';b.textContent='Enviar laudo';b.onclick=enviarLaudo;nx.appendChild(b);
  const ck=$('pane').querySelector('.ck');
  if(ck){const ims=cur.imgs.filter(i=>i.on);const semSig=ims.filter(i=>!(i.sig||'').trim()).length;
    ck.insertAdjacentHTML('beforeend',`<li class="${semSig||ims.length>MAX_IMGS?'no':''}"><b>${semSig||ims.length>MAX_IMGS?'!':'✓'}</b>${semSig?semSig+' imagem(ns) sem sigla':ims.length>MAX_IMGS?'Máximo de '+MAX_IMGS+' imagens no PDF':'Imagens com sigla'}</li>
      <li class="${cur.status==='final'?'':'no'}"><b>${cur.status==='final'?'✓':'!'}</b>${cur.status==='final'?'Finalizado'+(cur.numero?' · nº '+esc(cur.numero)+' · código '+esc(cur.codigo):''):'Só a Dra. Catherine finaliza. O PDF antes disso sai como prévia.'}</li>
      ${(cur.envios||[]).length?`<li><b>✓</b>Enviado: ${esc(cur.envios.map(x=>x.para+' por '+x.canal+' em '+new Date(x.em).toLocaleDateString('pt-BR')).join('; '))}</li>`:''}`)}
};
const bEnvM=document.createElement('button');bEnvM.textContent='Enviar laudo';bEnvM.onclick=()=>enviarLaudo();$('pop').insertBefore(bEnvM,$('bDup'));

/* ---------- limite de imagens no PDF ---------- */
const _gridImgs=gridImgs;
gridImgs=function(){_gridImgs();const n=cur?cur.imgs.filter(i=>i.on).length:0;const g=$('imgs');if(g&&n>MAX_IMGS&&!$('imgMax')){g.insertAdjacentHTML('beforebegin',`<div class="alerta" id="imgMax"><b>${n} imagens marcadas para o PDF</b><span>O máximo é ${MAX_IMGS}. Desmarque algumas antes de finalizar.</span></div>`)}else if(n<=MAX_IMGS&&$('imgMax'))$('imgMax').remove()};

/* ---------- Início: devolvidos aparecem para a laudista ---------- */
const _renderInicio3=renderInicio;
renderInicio=function(){_renderInicio3();const dv=LISTA.filter(d=>d.status==='devolvido');if(!dv.length)return;
  const el=document.createElement('div');el.className='alerta';el.innerHTML=`<b>${dv.length} laudo${dv.length>1?'s':''} devolvido${dv.length>1?'s':''} para ajuste</b><span>${dv.slice(0,4).map(d=>esc((d.pac?.nome||'Sem nome')+(d.notaRev?': '+d.notaRev:''))).join(' · ')}</span>`;
  el.style.cursor='pointer';el.onclick=()=>abrir(dv[0].id);$('vInicio').querySelector('.hero').after(el)};

/* ---------- Paciente: contato do tutor no laudo (com ou sem agendamento) ---------- */
let syncT=null;
const _tPac=tPac;
tPac=function(){_tPac();
  const p=cur.pac,ag=AGS.find(a=>a.laudo_id===cur.id)||AGS.find(a=>a.id===cur.agId);
  const tut=(ag&&porId(TUT,ag.tutor_id))||TUT.find(x=>x.nome.toLowerCase()===(p.tutor||'').trim().toLowerCase());
  cur.contato=cur.contato||{wa:tut?tut.telefone:'',email:tut?tut.email:'',end:tut?tut.endereco:''};
  const c=cur.contato;
  const card=document.createElement('div');card.className='card';
  card.innerHTML=`<h3 style="font-size:20px;margin-bottom:4px">Contato do tutor</h3><p class="mut" style="margin:0 0 12px">${ag?'Veio do agendamento.':'Laudo sem agendamento: o que você preencher aqui vai para o cadastro do tutor e é usado no envio do laudo.'}</p>
   <div class="grid2"><label class="f">WhatsApp<input id="cWa" type="tel" inputmode="tel" value="${esc(c.wa||'')}" placeholder="48 99999-0000"></label>
   <label class="f">E-mail<input id="cMail" type="email" value="${esc(c.email||'')}" placeholder="tutor@email.com"></label>
   <label class="f">Endereço (domicílio)<input id="cEnd" value="${esc(c.end||'')}"></label></div><p class="mut" id="cSt" style="margin:8px 0 0"></p>`;
  $('pane').querySelector('.card').after(card);
  /* autocompletar tutor e paciente pelo cadastro */
  const ti=$('pane').querySelector('[data-p=tutor]'),ni=$('pane').querySelector('[data-p=nome]');
  ti.setAttribute('list','dlTutP');ti.setAttribute('autocomplete','off');ni.setAttribute('list','dlPacP');ni.setAttribute('autocomplete','off');
  card.insertAdjacentHTML('beforeend',`<datalist id="dlTutP">${TUT.map(t=>`<option value="${esc(t.nome)}">`).join('')}</datalist><datalist id="dlPacP"></datalist>`);
  const pacs=()=>{const tt=TUT.find(x=>x.nome.toLowerCase()===ti.value.trim().toLowerCase());$('dlPacP').innerHTML=PAC.filter(x=>!tt||x.tutor_id===tt.id).map(x=>`<option value="${esc(x.nome)}">`).join('');return tt};
  pacs();
  const CAMPOS=[['cWa','telefone','wa'],['cMail','email','email'],['cEnd','endereco','end']];
  ti.addEventListener('change',()=>{const tt=pacs();const nm=ti.value.trim().toLowerCase();
    if(c.de&&c.de.toLowerCase()!==nm){const ant=TUT.find(x=>x.nome.toLowerCase()===c.de.toLowerCase());CAMPOS.forEach(([i,k,ck])=>{if(ant&&$(i).value===(ant[k]||'')){$(i).value='';c[ck]=''}});c.de=null}
    if(tt){CAMPOS.forEach(([i,k,ck])=>{if(!$(i).value&&tt[k]){$(i).value=tt[k];c[ck]=tt[k]}});c.de=tt.nome}
    marcar();agSync()});
  ni.addEventListener('change',()=>{const tt=pacs();const pp=PAC.find(x=>x.nome.toLowerCase()===ni.value.trim().toLowerCase()&&(!tt||x.tutor_id===tt.id));if(!pp)return;
    if(pp.especie!==p.especie)toast('No cadastro, '+pp.nome+' é '+(pp.especie==='felina'?'gato':'cão')+'. Para trocar a espécie use ⋯ › Recarregar modelo.',6000);
    const sx=$('pane').querySelector('[data-p=sexo]');if(pp.sexo!==p.sexo){sx.value=pp.sexo;sx.dispatchEvent(new Event('input'))}
    const r=$('pane').querySelector('[data-p=raca]');if(pp.raca){r.value=pp.raca;p.raca=pp.raca}
    const id=idadeDe(pp.nascimento);const ii=$('pane').querySelector('[data-p=idade]');if(id&&!ii.value){ii.value=id;p.idade=id}marcar()});
  [['cWa','wa'],['cMail','email'],['cEnd','end']].forEach(([i,k])=>$(i).addEventListener('input',e=>{c[k]=e.target.value.trim();marcar();agSync()}));
};
function agSync(){clearTimeout(syncT);syncT=setTimeout(sincronizarTutor,1500)}
async function sincronizarTutor(){
  if(!cur||!cur.pac.tutor||!cur.pac.tutor.trim()||somenteLeitura())return;const c=cur.contato||{};if(!c.wa&&!c.email&&!c.end)return;
  const nm=cur.pac.tutor.trim();const ag=AGS.find(a=>a.laudo_id===cur.id)||AGS.find(a=>a.id===cur.agId);
  let tut=(ag&&porId(TUT,ag.tutor_id))||TUT.find(x=>x.nome.toLowerCase()===nm.toLowerCase());
  const dados={telefone:c.wa||'',email:c.email||'',endereco:c.end||''};
  try{
    if(!tut){const r=await SB.from('tutores').insert({nome:nm,...dados}).select().single();if(r.error)throw r.error;tut=r.data;TUT.push(tut)}
    else{const up={};Object.keys(dados).forEach(k=>{if(dados[k]&&dados[k]!==tut[k])up[k]=dados[k]});if(!Object.keys(up).length)return;const r=await SB.from('tutores').update(up).eq('id',tut.id);if(r.error)throw r.error;Object.assign(tut,up)}
    const s=$('cSt');if(s)s.textContent='Salvo no cadastro de '+tut.nome+'.';
  }catch(e){const s=$('cSt');if(s)s.textContent='Não consegui salvar no cadastro: '+(e.message||e)}
}
const _contatos=contatos;
contatos=function(){const r=_contatos();const c=cur.contato;if(c&&(c.wa||c.email)){r.tut=r.tut?{...r.tut,telefone:c.wa||r.tut.telefone,email:c.email||r.tut.email}:{telefone:c.wa||'',email:c.email||''}}return r};

/* ---------- laudos antigos ganham os órgãos novos do modelo ---------- */
function normalizarOrgs(d){
  if(!d||!d.orgs)return false;let mudou=false;const esp=d.pac.especie,sx=d.pac.sexo;
  const ut=d.orgs.find(o=>o.k==='ut');
  if(ut&&ut.text==='Não individualizados neste exame.'&&!ut.chips.length){ut.text=tpl(esp,'ut').text;ut.on=sx==='F';ut.m={};mudou=true}
  /* texto antigo com ovários e útero juntos: separa nos dois órgãos */
  if(ut&&!d.orgs.some(o=>o.k==='ov')){const m=ut.text.match(/Ov[áa]rios\s*:\s*([\s\S]*?)\s*Corpo e cornos uterinos\s*:\s*([\s\S]*)$/i);
    if(m){const iu=d.orgs.indexOf(ut);d.orgs.splice(iu,0,{k:'ov',on:ut.on,text:m[1].trim(),chips:[],m:{},prev:{}});ut.text=m[2].trim();mudou=true}}
  const ord=modelo(esp).map(t=>t.k);
  ord.forEach((k,i)=>{if(d.orgs.some(o=>o.k===k))return;const t=tpl(esp,k);
    const novo={k,on:!t.off&&(!t.sex||t.sex===sx),text:t.text,chips:[],m:{},prev:{}};
    const depois=ord.slice(i+1).map(x=>d.orgs.findIndex(o=>o.k===x)).filter(x=>x>=0);
    d.orgs.splice(depois.length?Math.min(...depois):d.orgs.length,0,novo);mudou=true});
  if(d.impAuto&&(d.imp===SEM_ALT||!d.imp)){d.imp=gerarImpDe(d);mudou=true}
  return mudou;
}
const _abrir=abrir;
abrir=async function(id){await _abrir(id);if(cur&&normalizarOrgs(cur)&&!somenteLeitura()){marcar();if(tab==='ana')renderTab()}};

const _novoLaudo=novoLaudo;
novoLaudo=function(e,s){const n=_novoLaudo(e,s);n.imp=gerarImpDe(n);return n};
