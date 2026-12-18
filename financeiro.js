/* ===================== Início (painel) e Financeiro ===================== */
MOD='inicio';
let LANC=[],PRECOS=[],finMes=hoje().slice(0,7),finAba='receber';
const FORMAS={pix:'Pix',dinheiro:'Dinheiro',cartao:'Cartão',transferencia:'Transferência',boleto:'Boleto',plano:'Plano'};
const LST={a_receber:'A receber',pago:'Recebido',cancelado:'Cancelado'};
const nomeMes=m=>{const[a,b]=m.split('-').map(Number);return MES[b-1]+' de '+a};
const somaMes=(m,n)=>{const[a,b]=m.split('-').map(Number);const d=new Date(a,b-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const fimMes=m=>{const[a,b]=m.split('-').map(Number);return isoDia(new Date(a,b,0))};
const quem=l=>l.pagador==='clinica'?((porId(CLIN,l.clinica_id)||{}).nome||'Clínica'):l.pagador==='plano'?('Plano'+(l.plano?' '+l.plano:'')):((porId(TUT,l.tutor_id)||{}).nome||'Tutor');
const tot=a=>a.reduce((s,l)=>s+Number(l.valor||0),0);

/* módulos na ordem do portal */
(function(){const n=$('mods').querySelector('.in');n.innerHTML=`<button data-m="inicio" class="on">Início</button><button data-m="agenda">Agenda</button><button data-m="lista">Laudos</button><button data-m="fin" class="hide" id="mFin">Financeiro</button><button data-m="cad">Cadastros</button>`})();
const _irModulo=irModulo;
irModulo=function(m){
  if(m==='fin'&&!ADMIN)m='inicio';
  ['vInicio','vFin'].forEach(i=>$(i).classList.add('hide'));
  if(m==='inicio'||m==='fin'){MOD=m;['vLista','vAgenda','vCad'].forEach(i=>$(i).classList.add('hide'));$('mods').classList.remove('hide');$('mods').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));$('bNovo').classList.add('hide');
    if(m==='inicio'){$('vInicio').classList.remove('hide');renderInicio()}else{$('vFin').classList.remove('hide');carregarFin()}
    return}
  _irModulo(m);
};

async function carregarLancAgenda(){if(!ADMIN)return;const ini=new Date();ini.setDate(ini.getDate()-60);const fim=new Date();fim.setDate(fim.getDate()+180);
  const {data}=await SB.from('lancamentos').select('*').gte('competencia',isoDia(ini)).lte('competencia',isoDia(fim));LANC=data||[];
  SB.channel('fin').on('postgres_changes',{event:'*',schema:'public',table:'lancamentos'},pl=>{if(pl.eventType==='DELETE')LANC=LANC.filter(x=>x.id!==pl.old.id);else{const i=LANC.findIndex(x=>x.id===pl.new.id);if(i>=0)LANC[i]=pl.new;else LANC.push(pl.new)}
    if($('dlg').classList.contains('hide')){if(MOD==='fin')renderFin();if(MOD==='inicio')renderInicio()}}).subscribe();
  const p=await SB.from('precos').select('*').order('exame');PRECOS=p.data||[];}
const _carregarAgenda=carregarAgenda;
carregarAgenda=async function(){$('mFin').classList.toggle('hide',!ADMIN);await _carregarAgenda();await carregarLancAgenda();if(MOD==='inicio')renderInicio()};
function precoSugerido(exame,local,cliId){const e=(exame||'').toLowerCase();
  const a=PRECOS.find(p=>p.clinica_id&&p.clinica_id===cliId&&p.exame.toLowerCase()===e&&(!p.local_tipo||p.local_tipo===local));
  const b=PRECOS.filter(p=>!p.clinica_id&&p.exame.toLowerCase()===e&&(!p.local_tipo||p.local_tipo===local)).sort((x,y)=>(x.local_tipo?0:1)-(y.local_tipo?0:1))[0];
  return (a||b||{}).valor??null}

/* lançamento visível no card da agenda (só admin) */
const _cardAg=cardAg;
cardAg=function(a){let h=_cardAg(a);if(!ADMIN)return h;const l=LANC.find(x=>x.atendimento_id===a.id);if(!l)return h;
  const chip=`<span class="st ${l.status==='pago'?'final':l.status==='cancelado'?'rascunho':'revisao'}" style="margin:0 0 0 6px">${esc(brl(l.valor))} · ${esc(LST[l.status])}</span>`;
  return h.replace('<div class="aga">','<p style="margin:6px 0 0">'+chip+'</p><div class="aga">')};
/* valor no formulário: só admin, com sugestão da tabela */
const _formAg=formAg;
formAg=function(a){_formAg(a);const v=$('fVal');if(!v)return;const w=v.closest('label');
  if(!ADMIN){w.classList.add('hide');return}
  const dica=document.createElement('small');dica.className='mut';w.appendChild(dica);
  const upd=()=>{const cli=CLIN.find(x=>x.nome.toLowerCase()===($('fCli').value||'').trim().toLowerCase());const loc=$('fLoc').querySelector('.on')?.dataset.v||'clinica';const p=precoSugerido($('fExa').value,loc,cli&&cli.id);dica.textContent=p!=null?'Tabela: '+brl(p)+(v.value?'':' (usado se ficar vazio)'):'Sem preço na tabela para esse exame.'};
  ['fCli','fExa','fVal'].forEach(i=>$(i).addEventListener('input',upd));$('fLoc').addEventListener('click',()=>setTimeout(upd,0));upd()};

/* ---------- Início ---------- */
function renderInicio(){
  const h=new Date(),hj=agsDoDia(hoje()).filter(a=>a.status!=='cancelado');const agora=Date.now();
  const prox=hj.find(a=>new Date(a.inicio).getTime()+a.duracao_min*60000>agora);
  const abertos=LISTA.filter(d=>d.status!=='final').sort((a,b)=>(b.atualizado||0)-(a.atualizado||0));
  const revisao=abertos.filter(d=>d.status==='revisao');
  const semLaudo=AGS.filter(a=>a.status!=='cancelado'&&a.status!=='faltou'&&!a.laudo_id&&new Date(a.inicio).getTime()<agora&&new Date(a.inicio).getTime()>agora-30*864e5);
  const mes=hoje().slice(0,7),lm=LANC.filter(l=>l.competencia.startsWith(mes)&&l.status!=='cancelado');
  const saud=h.getHours()<12?'Bom dia':h.getHours()<18?'Boa tarde':'Boa noite';
  const nome=(PERFIL&&PERFIL.nome||'').split(' ')[0];
  const linhaAg=a=>{const p=porId(PAC,a.paciente_id)||{},c=porId(CLIN,a.clinica_id);return `<button class="il" data-ag="${esc(a.id)}"><b>${hhmm(new Date(a.inicio))}</b><span>${esc(p.nome||'Paciente')} · ${esc(a.local_tipo==='domicilio'?'Domicílio':(c?c.nome:'Clínica'))}</span><i class="st ${a.status==='realizado'?'final':a.status==='confirmado'?'revisao':'rascunho'}">${esc(AST[a.status])}</i></button>`};
  $('vInicio').innerHTML=`<div class="hero"><div style="flex:1 1 280px"><h2>${saud}${nome?', '+esc(nome):''}</h2><p>${esc(DSEM[h.getDay()])}, ${h.getDate()} de ${MES[h.getMonth()]}${prox?` · próximo atendimento às ${hhmm(new Date(prox.inicio))}`:''}</p></div>
    <div class="next"><button class="btn ghost" id="iLaudo">+ Novo laudo</button><button class="btn pri" id="iAg">+ Agendar</button></div></div>
   <div class="kpis">
    <div class="kpi"><small>Atendimentos hoje</small><b>${hj.length}</b></div>
    <div class="kpi"><small>Laudos em aberto</small><b>${abertos.length}</b><span>${revisao.length} em revisão</span></div>
    ${ADMIN?`<div class="kpi"><small>Recebido em ${MES[h.getMonth()]}</small><b>${esc(brl(tot(lm.filter(l=>l.status==='pago'))))}</b></div><div class="kpi"><small>A receber em ${MES[h.getMonth()]}</small><b>${esc(brl(tot(lm.filter(l=>l.status==='a_receber'))))}</b></div>`:''}
   </div>
   <div class="ig">
    <div class="card"><div class="orow"><h3>Hoje</h3><button class="lnk" data-go="agenda">Abrir agenda</button></div>${hj.length?hj.map(linhaAg).join(''):'<p class="mut">Nenhum atendimento hoje.</p>'}</div>
    <div class="card"><div class="orow"><h3>Laudos para terminar</h3><button class="lnk" data-go="lista">Ver todos</button></div>${abertos.length?abertos.slice(0,6).map(d=>`<button class="il" data-l="${esc(d.id)}"><b>${esc(fdata(d.data).slice(0,5))}</b><span>${esc(d.pac?.nome||'Sem nome')} · ${esc(d.pac?.tutor||'')}</span><i class="st ${esc(d.status)}">${esc(STL[d.status])}</i></button>`).join(''):'<p class="mut">Tudo em dia.</p>'}</div>
    ${semLaudo.length?`<div class="card"><div class="orow"><h3>Atendidos sem laudo</h3></div><p class="mut" style="margin-top:0">Atendimentos dos últimos 30 dias que ainda não viraram laudo.</p>${semLaudo.slice(0,6).map(linhaAg).join('')}</div>`:''}
   </div>`;
  const V=$('vInicio');
  $('iAg').onclick=()=>{irModulo('agenda');formAg()};$('iLaudo').onclick=()=>$('bNovo').click();
  V.onclick=async e=>{const g=e.target.closest('[data-go]');if(g)return irModulo(g.dataset.go);const l=e.target.closest('[data-l]');if(l)return abrir(l.dataset.l);
    const a=e.target.closest('[data-ag]');if(a){const ag=AGS.find(x=>x.id===a.dataset.ag);if(ag){diaSel=isoDia(new Date(ag.inicio));irModulo('agenda')}}};
}

/* ---------- Financeiro ---------- */
async function carregarFin(){
  const {data,error}=await SB.from('lancamentos').select('*').gte('competencia',finMes+'-01').lte('competencia',fimMes(finMes)).order('competencia');
  if(error){toast(error.message);return}
  const fora=LANC.filter(l=>!l.competencia.startsWith(finMes));LANC=[...fora,...(data||[])];
  const p=await SB.from('precos').select('*').order('exame');PRECOS=p.data||[];
  renderFin();
}
function renderFin(){
  const L=LANC.filter(l=>l.competencia.startsWith(finMes)),V=L.filter(l=>l.status!=='cancelado');
  const rec=V.filter(l=>l.status==='pago'),pend=V.filter(l=>l.status==='a_receber');
  const por=k=>V.filter(l=>l.pagador===k);
  const abas={receber:`A receber (${pend.length})`,recebidos:`Recebidos (${rec.length})`,clinicas:'Fechamento por clínica',planos:'Planos de saúde',precos:'Tabela de preços'};
  let corpo='';
  if(finAba==='receber'||finAba==='recebidos'){const arr=(finAba==='receber'?pend:rec).sort((a,b)=>a.competencia<b.competencia?-1:1);
    corpo=arr.length?`<div class="fl">${arr.map(linhaLanc).join('')}</div>`:`<div class="empty">${finAba==='receber'?'Nada a receber neste mês.':'Nenhum recebimento registrado neste mês.'}</div>`}
  if(finAba==='clinicas'||finAba==='planos'){const k=finAba==='clinicas'?'clinica':'plano';const g={};por(k).forEach(l=>{const id=k==='clinica'?(l.clinica_id||'-'):(l.plano||'Sem nome');(g[id]=g[id]||[]).push(l)});
    const ids=Object.keys(g);corpo=ids.length?ids.map(id=>{const a=g[id],ab=a.filter(l=>l.status==='a_receber');const nm=k==='clinica'?((porId(CLIN,id)||{}).nome||'Clínica sem cadastro'):id;const cobr=k==='clinica'&&(porId(CLIN,id)||{}).cobranca==='mensal';
      return `<div class="card"><div class="orow"><div><h3 style="font-size:19px">${esc(nm)}</h3><span class="mut">${a.length} exame${a.length>1?'s':''}${cobr?' · cobrança mensal':''}</span></div><div style="text-align:right"><b style="font-size:20px">${esc(brl(tot(a)))}</b><br><span class="mut">${ab.length?'A receber '+esc(brl(tot(ab))):'Tudo recebido'}</span></div></div>
       <div class="fl" style="margin-top:8px">${a.map(linhaLanc).join('')}</div>
       <div class="next" style="margin-top:10px"><button class="btn ghost" data-ext="${esc(k)}|${esc(id)}">Copiar extrato</button><button class="btn ghost" data-csv="${esc(k)}|${esc(id)}">Baixar planilha</button>${ab.length?`<button class="btn pri" data-rall="${esc(k)}|${esc(id)}">Receber ${esc(brl(tot(ab)))}</button>`:''}</div></div>`}).join(''):`<div class="empty">Nenhum exame ${k==='clinica'?'pago por clínica':'por plano de saúde'} neste mês.</div>`}
  if(finAba==='precos')corpo=`<div class="card"><p class="mut" style="margin-top:0">O valor da tabela entra sozinho no atendimento quando você não digita um valor na agenda. Um preço de clínica vale só para ela e tem prioridade sobre o geral.</p>
     ${PRECOS.length?`<div class="fl">${PRECOS.map(p=>`<button class="fr" data-pr="${esc(p.id)}"><span><b>${esc(p.exame)}</b><br><small class="mut">${p.clinica_id?esc((porId(CLIN,p.clinica_id)||{}).nome||'Clínica'):'Geral'} · ${p.local_tipo==='domicilio'?'Domicílio':p.local_tipo==='clinica'?'Na clínica':'Qualquer local'}</small></span><b>${esc(brl(p.valor))}</b></button>`).join('')}</div>`:'<p class="mut">Nenhum preço cadastrado.</p>'}
     <div class="next" style="margin-top:10px"><button class="btn pri" id="prNovo">+ Novo preço</button></div></div>`;
  const pct=V.length?Math.round(tot(rec)/Math.max(1,tot(V))*100):0;
  $('vFin').innerHTML=`<div class="hero"><div style="flex:1 1 280px"><h2>Financeiro</h2><p>Gerado pela agenda: cada atendimento vira um valor a receber.</p></div>
    <div class="sem" style="margin:0;flex:0 1 340px"><button class="ib" id="fmA" aria-label="Mês anterior">‹</button><b style="flex:1;text-align:center;font-size:17px">${esc(nomeMes(finMes))}</b><button class="ib" id="fmP" aria-label="Próximo mês">›</button></div></div>
   <div class="kpis">
    <div class="kpi"><small>Total do mês</small><b>${esc(brl(tot(V)))}</b><span>${V.length} atendimento${V.length===1?'':'s'}</span></div>
    <div class="kpi ok"><small>Recebido</small><b>${esc(brl(tot(rec)))}</b><span>${pct}% do total</span><div class="bar"><i style="width:${pct}%"></i></div></div>
    <div class="kpi wa"><small>A receber</small><b>${esc(brl(tot(pend)))}</b><span>${pend.length} lançamento${pend.length===1?'':'s'}</span></div>
    <div class="kpi"><small>Por quem paga</small><span>Clínicas ${esc(brl(tot(por('clinica'))))}<br>Tutores ${esc(brl(tot(por('tutor'))))}<br>Planos ${esc(brl(tot(por('plano'))))}</span></div>
   </div>
   <div class="seg" id="finAbas">${Object.keys(abas).map(k=>`<button data-f="${k}" class="${finAba===k?'on':''}">${abas[k]}</button>`).join('')}</div>${corpo}`;
  $('fmA').onclick=()=>{finMes=somaMes(finMes,-1);carregarFin()};$('fmP').onclick=()=>{finMes=somaMes(finMes,1);carregarFin()};
  $('finAbas').onclick=e=>{const b=e.target.closest('[data-f]');if(b){finAba=b.dataset.f;renderFin()}};
  const pn=$('prNovo');if(pn)pn.onclick=()=>formPreco();
  $('vFin').onclick=clickFin;
}
function linhaLanc(l){const p=porId(PAC,l.paciente_id)||{},d=dLocal(l.competencia);
  return `<button class="fr${l.status==='cancelado'?' cx':''}" data-lc="${esc(l.id)}"><span><b>${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')} · ${esc(p.nome||l.descricao)}</b><br><small class="mut">${esc(quem(l))} · ${esc(l.descricao)}${l.status==='pago'&&l.forma?' · '+esc(FORMAS[l.forma]):''}${Number(l.valor)===0?' · sem valor':''}</small></span><span style="text-align:right"><b>${esc(brl(l.valor))}</b><br><small class="st ${l.status==='pago'?'final':'revisao'}">${esc(LST[l.status])}</small></span></button>`}
async function clickFin(e){
  const lc=e.target.closest('[data-lc]');if(lc)return formReceber(LANC.find(x=>x.id===lc.dataset.lc));
  const pr=e.target.closest('[data-pr]');if(pr)return formPreco(PRECOS.find(x=>x.id===pr.dataset.pr));
  const grp=(s)=>{const[k,id]=s.split('|');return LANC.filter(l=>l.competencia.startsWith(finMes)&&l.status!=='cancelado'&&l.pagador===k&&(k==='clinica'?(l.clinica_id||'-')===id:(l.plano||'Sem nome')===id))};
  const ra=e.target.closest('[data-rall]');if(ra){const a=grp(ra.dataset.rall).filter(l=>l.status==='a_receber');return formReceber(null,a)}
  const ex=e.target.closest('[data-ext]');if(ex){const a=grp(ex.dataset.ext);const nm=ex.dataset.ext.startsWith('clinica')?((porId(CLIN,ex.dataset.ext.split('|')[1])||{}).nome||''):ex.dataset.ext.split('|')[1];
    const txt=`Extrato ${nm} · ${nomeMes(finMes)}\nDra. Catherine Bicca Fragoso · Ultrassonografia veterinária\n\n`+a.map(l=>`${fdata(l.competencia)}  ${(porId(PAC,l.paciente_id)||{}).nome||''}${l.tutor_id?' ('+((porId(TUT,l.tutor_id)||{}).nome||'')+')':''}  ${l.descricao}  ${brl(l.valor)}${l.status==='pago'?'  recebido':''}`).join('\n')+`\n\nTotal: ${brl(tot(a))}\nA receber: ${brl(tot(a.filter(l=>l.status==='a_receber')))}`;
    try{await navigator.clipboard.writeText(txt);toast('Extrato copiado. Cole no WhatsApp ou no e-mail da clínica.')}catch(_){dialogo(`<h3>Extrato</h3><textarea rows="12" readonly>${esc(txt)}</textarea>`,[['Fechar',null]])}return}
  const cv=e.target.closest('[data-csv]');if(cv){const a=grp(cv.dataset.csv);const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
    const csv='\ufeffData;Paciente;Tutor;Exame;Valor;Situação\n'+a.map(l=>[fdata(l.competencia),(porId(PAC,l.paciente_id)||{}).nome,(porId(TUT,l.tutor_id)||{}).nome,l.descricao,String(l.valor).replace('.',','),LST[l.status]].map(q).join(';')).join('\n');
    const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));el.download=('extrato_'+cv.dataset.csv.split('|')[1]+'_'+finMes).replace(/[^\w-]+/g,'_')+'.csv';document.body.appendChild(el);el.click();setTimeout(()=>el.remove(),3000)}
}
function formReceber(l,lote){
  const varios=!!lote;const alvo=varios?lote:[l];if(!alvo.length)return;
  const pago=!varios&&l.status==='pago';
  dialogo(`<h3>${varios?'Receber '+alvo.length+' lançamentos':pago?'Recebimento':'Registrar recebimento'}</h3>
   ${varios?`<p style="margin:0">Total: <b>${esc(brl(tot(alvo)))}</b></p>`:`<p class="mut" style="margin:0">${esc((porId(PAC,l.paciente_id)||{}).nome||'')} · ${esc(quem(l))} · ${esc(fdata(l.competencia))}</p>`}
   ${!varios?`<label class="f">Valor (R$)<input id="rVal" inputmode="decimal" value="${esc(String(l.valor).replace('.',','))}"></label>`:''}
   <label class="f">Forma<select id="rForma">${Object.keys(FORMAS).map(k=>`<option value="${k}"${(l&&l.forma===k)||(!l?.forma&&(alvo[0].pagador==='plano'?k==='plano':k==='pix'))?' selected':''}>${FORMAS[k]}</option>`).join('')}</select></label>
   <label class="f">Data do recebimento<input id="rData" type="date" value="${esc((l&&l.pago_em)||hoje())}"></label>
   ${!varios?`<label class="f">Observação<input id="rObs" value="${esc(l.obs||'')}"></label>`:''}
   <p class="mut" id="rMsg" style="margin:0;color:var(--acc)"></p>
   <div class="row">${pago?`<button class="btn ghost" id="rDesf" style="margin-right:auto">Voltar para a receber</button>`:''}<button class="btn ghost" id="rCan">Cancelar</button><button class="btn pri" id="rOk">${pago?'Salvar':'Marcar como recebido'}</button></div>`,[]);
  $('dlgBox').querySelector('.row:last-child')?.remove();
  $('rCan').onclick=()=>$('dlg').classList.add('hide');
  const salvar=async(up,ids,novoValor)=>{const {error}=await SB.from('lancamentos').update(up).in('id',ids);if(error){$('rMsg').textContent=error.message;return false}
    if(novoValor!=null&&l.atendimento_id)await SB.from('agendamentos').update({valor:novoValor}).eq('id',l.atendimento_id);
    LANC.forEach(x=>{if(ids.includes(x.id))Object.assign(x,up)});return true};
  const d=$('rDesf');if(d)d.onclick=async()=>{if(await salvar({status:'a_receber',pago_em:null,forma:null},[l.id])){$('dlg').classList.add('hide');renderFin()}};
  $('rOk').onclick=async()=>{const up={status:'pago',forma:$('rForma').value,pago_em:$('rData').value||hoje()};let nv=null;
    if(!varios){const t=$('rVal').value.trim().replace(/\./g,'').replace(',','.');nv=Number(t);if(t===''||isNaN(nv)){$('rMsg').textContent='Valor inválido.';return}up.valor=nv;up.obs=$('rObs').value.trim();if(nv===Number(l.valor))nv=null}
    if(await salvar(up,alvo.map(x=>x.id),nv)){$('dlg').classList.add('hide');renderFin();toast('Recebimento registrado.')}};
}
function formPreco(p){p=p||{};
  dialogo(`<h3>${p.id?'Editar preço':'Novo preço'}</h3>
   <label class="f">Exame<input id="pExa" value="${esc(p.exame||'Ultrassom abdominal total')}"></label>
   <label class="f">Local<select id="pLoc"><option value="">Qualquer local</option><option value="clinica"${p.local_tipo==='clinica'?' selected':''}>Na clínica</option><option value="domicilio"${p.local_tipo==='domicilio'?' selected':''}>Domicílio</option></select></label>
   <label class="f">Vale para<select id="pCli"><option value="">Todas (preço geral)</option>${CLIN.map(c=>`<option value="${esc(c.id)}"${p.clinica_id===c.id?' selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
   <label class="f">Valor (R$)<input id="pVal" inputmode="decimal" value="${p.valor!=null?esc(String(p.valor).replace('.',',')):''}"></label>
   <p class="mut" id="pMsg" style="margin:0;color:var(--acc)"></p>
   <div class="row">${p.id?`<button class="btn ghost" id="pDel" style="color:var(--acc);margin-right:auto">Excluir</button>`:''}<button class="btn ghost" id="pCan">Cancelar</button><button class="btn pri" id="pOk">Salvar</button></div>`,[]);
  $('dlgBox').querySelector('.row:last-child')?.remove();
  $('pCan').onclick=()=>$('dlg').classList.add('hide');
  const dl=$('pDel');if(dl)dl.onclick=async()=>{await SB.from('precos').delete().eq('id',p.id);$('dlg').classList.add('hide');carregarFin()};
  $('pOk').onclick=async()=>{const t=$('pVal').value.trim().replace(/\./g,'').replace(',','.');const v=Number(t);if(t===''||isNaN(v)){$('pMsg').textContent='Valor inválido.';return}
    const row={exame:$('pExa').value.trim()||'Ultrassom abdominal total',local_tipo:$('pLoc').value||null,clinica_id:$('pCli').value||null,valor:v};
    const r=p.id?await SB.from('precos').update(row).eq('id',p.id):await SB.from('precos').insert(row);if(r.error){$('pMsg').textContent=r.error.message;return}
    $('dlg').classList.add('hide');carregarFin();toast('Preço salvo. Vale para os próximos atendimentos.')};
}
