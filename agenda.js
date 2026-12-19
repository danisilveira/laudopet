/* ===================== módulos: Laudos · Agenda · Cadastros ===================== */
let MOD='lista',CLIN=[],TUT=[],PAC=[],AGS=[],diaSel=hoje(),cadAba='tutores';
const DSEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const AST={agendado:'Agendado',confirmado:'Confirmado',realizado:'Realizado',cancelado:'Cancelado',faltou:'Faltou'};
const PAG={clinica:'Clínica paga',tutor:'Tutor paga na hora',plano:'Plano de saúde'};
const isoDia=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dLocal=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
const hhmm=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const somaDia=(s,n)=>{const d=dLocal(s);d.setDate(d.getDate()+n);return isoDia(d)};
const fone=s=>String(s||'').replace(/\D/g,'');
const brl=v=>v==null||v===''?'':Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const porId=(a,id)=>a.find(x=>x.id===id);
function idadeDe(nasc){if(!nasc)return'';const n=dLocal(nasc),h=new Date();let m=(h.getFullYear()-n.getFullYear())*12+h.getMonth()-n.getMonth();if(h.getDate()<n.getDate())m--;if(m<0)return'';return m<12?m+'M':Math.floor(m/12)+'A'}

function irModulo(m){
  MOD=m;['vLista','vAgenda','vCad'].forEach(i=>$(i).classList.add('hide'));
  $('mods').classList.remove('hide');$('mods').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  $('bNovo').classList.toggle('hide',m!=='lista');
  if(m==='lista'){$('vLista').classList.remove('hide');renderLista()}
  if(m==='agenda'){$('vAgenda').classList.remove('hide');renderAgenda()}
  if(m==='cad'){$('vCad').classList.remove('hide');renderCad()}
}
$('mods').onclick=e=>{const b=e.target.closest('[data-m]');if(b){irModulo(b.dataset.m);scrollTo(0,0)}};

async function carregarCadastros(){
  const [c,t,p]=await Promise.all([SB.from('clinicas').select('*').order('nome'),SB.from('tutores').select('*').order('nome'),SB.from('pacientes').select('*').order('nome')]);
  CLIN=c.data||[];TUT=t.data||[];PAC=p.data||[];
}
async function carregarAgenda(){
  await carregarCadastros();
  const ini=new Date();ini.setDate(ini.getDate()-60);const fim=new Date();fim.setDate(fim.getDate()+180);
  const {data,error}=await SB.from('agendamentos').select('*').gte('inicio',ini.toISOString()).lte('inicio',fim.toISOString()).order('inicio');
  if(error){toast('Não consegui carregar a agenda: '+error.message,6000);return}
  AGS=data||[];
  SB.channel('agenda').on('postgres_changes',{event:'*',schema:'public',table:'agendamentos'},pl=>{
    if(pl.eventType==='DELETE')AGS=AGS.filter(x=>x.id!==pl.old.id);
    else{const i=AGS.findIndex(x=>x.id===pl.new.id);if(i>=0)AGS[i]=pl.new;else AGS.push(pl.new)}
    if(MOD==='agenda'&&$('dlg').classList.contains('hide'))renderAgenda();
  }).subscribe();
  if(MOD==='agenda')renderAgenda();
}

/* ---------- agenda ---------- */
function agsDoDia(s){return AGS.filter(a=>isoDia(new Date(a.inicio))===s).sort((a,b)=>a.inicio<b.inicio?-1:1)}
function renderAgenda(){
  const d=dLocal(diaSel);const ini=somaDia(diaSel,-((d.getDay()+6)%7));
  const sem=[...Array(7)].map((_,i)=>somaDia(ini,i));
  const lista=agsDoDia(diaSel);
  const ativos=lista.filter(a=>a.status!=='cancelado');
  const fimDia=ativos.length?new Date(Math.max(...ativos.map(a=>new Date(a.inicio).getTime()+a.duracao_min*60000))):null;
  $('vAgenda').innerHTML=`<div class="hero"><div style="flex:1 1 280px"><h2>Agenda</h2><p>${esc(DSEM[d.getDay()])}, ${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}${ativos.length?` · ${ativos.length} atendimento${ativos.length>1?'s':''} · até ${hhmm(fimDia)}`:''}</p></div>
    <div class="next"><button class="btn ghost" id="agHoje">Hoje</button><button class="btn pri" id="agNovo">+ Agendar</button></div></div>
   <div class="sem"><button class="ib" id="agAnt" aria-label="Semana anterior">‹</button>
    ${sem.map(s=>{const x=dLocal(s),n=agsDoDia(s).filter(a=>a.status!=='cancelado').length;return `<button class="dia${s===diaSel?' on':''}${s===hoje()?' hj':''}" data-d="${s}"><small>${DSEM[x.getDay()]}</small><b>${x.getDate()}</b><i>${n?n:''}</i></button>`}).join('')}
    <button class="ib" id="agProx" aria-label="Próxima semana">›</button></div>
   <div class="agl">${lista.length?lista.map(cardAg).join(''):`<div class="empty">Nenhum atendimento neste dia.<br><br><button class="btn pri" id="agNovo2">+ Agendar</button></div>`}</div>`;
  const V=$('vAgenda');
  V.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{diaSel=b.dataset.d;renderAgenda()});
  $('agAnt').onclick=()=>{diaSel=somaDia(diaSel,-7);renderAgenda()};$('agProx').onclick=()=>{diaSel=somaDia(diaSel,7);renderAgenda()};
  $('agHoje').onclick=()=>{diaSel=hoje();renderAgenda()};
  $('agNovo').onclick=()=>formAg();const n2=$('agNovo2');if(n2)n2.onclick=()=>formAg();
  V.querySelector('.agl').onclick=clickAg;
}
function cardAg(a){
  const t=porId(TUT,a.tutor_id)||{},p=porId(PAC,a.paciente_id)||{},c=porId(CLIN,a.clinica_id);
  const ini=new Date(a.inicio),fim=new Date(ini.getTime()+a.duracao_min*60000);
  const onde=a.local_tipo==='domicilio'?('Domicílio'+(a.endereco?' · '+a.endereco:'')):('Clínica'+(c?' · '+c.nome:''));
  const tel=fone(t.telefone);
  return `<div class="card ag ${esc(a.status)}" data-a="${esc(a.id)}">
   <div class="agt"><b>${hhmm(ini)}</b><span>${hhmm(fim)}</span></div>
   <div class="agc"><div class="orow"><h3>${esc(p.nome||'Paciente')}${t.nome?' · '+esc(t.nome):''}</h3><span class="st ${a.status==='realizado'?'final':a.status==='confirmado'?'revisao':'rascunho'}">${esc(AST[a.status])}</span></div>
    <p class="mut" style="margin:2px 0">${p.nome?esc(espLabel(p.especie,p.sexo))+' · ':''}${esc(a.exame)}${a.suspeita?' · '+esc(a.suspeita):''}</p>
    <p class="mut" style="margin:2px 0">${esc(onde)}</p>
    <p class="mut" style="margin:2px 0">${esc(PAG[a.pagador])}${a.pagador==='plano'&&a.plano?' ('+esc(a.plano)+')':''}${a.valor!=null?' · '+esc(brl(a.valor)):''}${a.vet_requisitante?' · '+esc(a.vet_requisitante):''}</p>
    ${a.obs?`<p class="mut" style="margin:2px 0">Obs.: ${esc(a.obs)}</p>`:''}
    <div class="aga">
     ${a.laudo_id&&LISTA.find(x=>x.id===a.laudo_id)?`<button class="btn dark" data-ac="abrir">Abrir laudo</button>`:a.status!=='cancelado'?`<button class="btn pri" data-ac="laudo">Iniciar laudo</button>`:''}
     ${a.status==='agendado'?`<button class="btn ghost" data-ac="confirmado">Confirmar</button>`:''}
     ${tel?`<a class="btn ghost" href="https://wa.me/55${esc(tel.replace(/^55/,''))}?text=${encodeURIComponent(msgConf(a,p))}" target="_blank" rel="noopener">WhatsApp</a>`:''}
     ${a.local_tipo==='domicilio'&&a.endereco?`<a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.endereco)}" target="_blank" rel="noopener">Mapa</a>`:''}
     <button class="btn ghost" data-ac="editar">Editar</button>
    </div></div></div>`;
}
function msgConf(a,p){const d=new Date(a.inicio);return `Olá! Aqui é da Dra. Catherine Bicca Fragoso. Confirmando o ultrassom ${p.nome?'do(a) '+p.nome+' ':''}em ${DSEM[d.getDay()].toLowerCase()}, ${d.getDate()}/${d.getMonth()+1}, às ${hhmm(d)}. Lembre do jejum de 8h de alimentos sólidos. Pode confirmar?`}
async function clickAg(e){
  const b=e.target.closest('[data-ac]');if(!b)return;const a=AGS.find(x=>x.id===b.closest('[data-a]').dataset.a);if(!a)return;const ac=b.dataset.ac;
  if(ac==='editar')return formAg(a);
  if(ac==='abrir'){await abrir(a.laudo_id);return}
  if(ac==='confirmado'){const {error}=await SB.from('agendamentos').update({status:'confirmado'}).eq('id',a.id);if(error)return toast(error.message);a.status='confirmado';renderAgenda();return}
  if(ac==='laudo')return iniciarLaudo(a);
}
async function iniciarLaudo(a){
  const t=porId(TUT,a.tutor_id)||{},p=porId(PAC,a.paciente_id)||{},c=porId(CLIN,a.clinica_id);
  const n=novoLaudo(p.especie||'canina',p.sexo||'M');
  Object.assign(n.pac,{nome:p.nome||'',tutor:t.nome||'',raca:p.raca||'SRD',idade:idadeDe(p.nascimento),req:a.local_tipo==='domicilio'?('Domiciliar'+(a.vet_requisitante?' '+a.vet_requisitante:'')):(c?c.nome:''),vet:a.vet_requisitante||'',susp:a.suspeita||''});
  n.data=isoDia(new Date(a.inicio));n.agId=a.id;
  cur=n;vk=0;aberto=n.orgs[0].k;LISTA.push(JSON.parse(JSON.stringify(n)));
  try{await salvarDoc(cur)}catch(err){toast(err.message);return}
  const {error}=await SB.from('agendamentos').update({laudo_id:n.id,status:'realizado'}).eq('id',a.id);
  if(!error){a.laudo_id=n.id;a.status='realizado'}
  tab='img';mostrar('edit');presenca();toast('Laudo criado com os dados do agendamento. Anexe as imagens.');
}

/* formulário de agendamento */
function formAg(a){
  a=a||{};const t=porId(TUT,a.tutor_id)||{},p=porId(PAC,a.paciente_id)||{},c=porId(CLIN,a.clinica_id)||{};
  const ini=a.inicio?new Date(a.inicio):null;
  const st={local:a.local_tipo||'clinica',pag:a.pagador||'clinica',esp:p.especie||'canina',sx:p.sexo||'M'};
  const I=(id,l,v,o='')=>`<label class="f">${l}<input id="${id}" value="${esc(v??'')}" ${o}></label>`;
  dialogo(`<h3>${a.id?'Editar atendimento':'Novo atendimento'}</h3>
   <div class="g3">${I('fData','Data',ini?isoDia(ini):diaSel,'type="date"')}${I('fHora','Hora',ini?hhmm(ini):'09:00','type="time" step="300"')}
    <label class="f">Duração<select id="fDur">${[20,30,40,50,60,90,120].map(m=>`<option value="${m}"${(a.duracao_min||40)===m?' selected':''}>${m} min</option>`).join('')}</select></label></div>
   <div class="opt" id="fLoc"><button data-v="clinica">Na clínica</button><button data-v="domicilio">Domicílio</button></div>
   <div id="fCliW">${I('fCli','Clínica',c.nome||'','list="dlCli" autocomplete="off"')}<datalist id="dlCli">${CLIN.map(x=>`<option value="${esc(x.nome)}">`).join('')}</datalist></div>
   <div class="g2">${I('fTut','Tutor',t.nome||'','list="dlTut" autocomplete="off"')}${I('fTel','WhatsApp do tutor',t.telefone||'','type="tel" inputmode="tel"')}</div>
   ${I('fMail','E-mail do tutor',t.email||'','type="email" autocomplete="off"')}
   <datalist id="dlTut">${TUT.map(x=>`<option value="${esc(x.nome)}">`).join('')}</datalist>
   <div id="fEndW">${I('fEnd','Endereço do atendimento',a.endereco||t.endereco||'','autocomplete="street-address"')}</div>
   <div class="g2">${I('fPac','Paciente',p.nome||'','list="dlPac" autocomplete="off"')}${I('fRaca','Raça',p.raca||'SRD')}</div>
   <datalist id="dlPac"></datalist>
   <div class="opt" id="fEsp"><button data-v="canina">Cão</button><button data-v="felina">Gato</button></div>
   <div class="opt" id="fSx"><button data-v="M">Macho</button><button data-v="F">Fêmea</button></div>
   ${I('fNasc','Nascimento (opcional)',p.nascimento||'','type="date"')}
   <div class="g2">${I('fExa','Exame',a.exame||'Ultrassom abdominal total')}${I('fVet','Vet requisitante',a.vet_requisitante||'','list="dl_vet"')}</div><datalist id="dl_vet">${datalist('vet')}</datalist>
   ${I('fSus','Suspeita clínica',a.suspeita||'')}
   <p class="mut" style="margin:0;font-weight:700">Quem paga</p>
   <div class="opt" id="fPag"><button data-v="clinica">Clínica</button><button data-v="tutor">Tutor na hora</button><button data-v="plano">Plano de saúde</button></div>
   <div class="g2"><div id="fPlaW">${I('fPla','Nome do plano',a.plano||'')}</div>${I('fVal','Valor (R$, opcional)',a.valor!=null?String(a.valor).replace('.',','):'','inputmode="decimal"')}</div>
   ${a.id?`<label class="f">Status<select id="fSt">${Object.keys(AST).map(k=>`<option value="${k}"${a.status===k?' selected':''}>${AST[k]}</option>`).join('')}</select></label>`:''}
   <label class="f">Observações<textarea id="fObs" rows="2">${esc(a.obs||'')}</textarea></label>
   <p class="mut" id="fMsg" style="margin:0;color:var(--acc)"></p>
   <div class="row">${a.id&&ADMIN?`<button class="btn ghost" id="fDel" style="color:var(--acc);margin-right:auto">Excluir</button>`:''}<button class="btn ghost" id="fCan">Cancelar</button><button class="btn pri" id="fOk">Salvar</button></div>`,[]);
  const box=$('dlgBox');box.querySelector('.row:last-child')?.remove();
  const opt=(id,k)=>{const el=$(id);const set=v=>{st[k]=v;el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));vis()};el.onclick=e=>{const b=e.target.closest('button');if(b){e.preventDefault();set(b.dataset.v)}};set(st[k])};
  function vis(){$('fCliW').classList.toggle('hide',st.local!=='clinica');$('fEndW').classList.toggle('hide',st.local!=='domicilio');$('fPlaW').classList.toggle('hide',st.pag!=='plano')}
  opt('fLoc','local');opt('fPag','pag');opt('fEsp','esp');opt('fSx','sx');
  const pacsDo=()=>{const tt=TUT.find(x=>x.nome.toLowerCase()===$('fTut').value.trim().toLowerCase());$('dlPac').innerHTML=PAC.filter(x=>!tt||x.tutor_id===tt.id).map(x=>`<option value="${esc(x.nome)}">`).join('');return tt};
  pacsDo();
  $('fTut').addEventListener('change',()=>{const tt=pacsDo();if(tt){if(!$('fTel').value)$('fTel').value=tt.telefone;if(!$('fMail').value)$('fMail').value=tt.email||'';if(!$('fEnd').value)$('fEnd').value=tt.endereco}});
  $('fPac').addEventListener('change',()=>{const tt=pacsDo();const pp=PAC.find(x=>x.nome.toLowerCase()===$('fPac').value.trim().toLowerCase()&&(!tt||x.tutor_id===tt.id));if(pp){$('fRaca').value=pp.raca;$('fNasc').value=pp.nascimento||'';opt('fEsp','esp');st.esp=pp.especie;st.sx=pp.sexo;$('fEsp').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===pp.especie));$('fSx').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===pp.sexo))}});
  $('fCli').addEventListener('change',()=>{const cc=CLIN.find(x=>x.nome.toLowerCase()===$('fCli').value.trim().toLowerCase());if(cc&&!a.id){/* clínica com cobrança mensal: pagador clínica */st.pag='clinica';$('fPag').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v==='clinica'));vis()}});
  $('fCan').onclick=()=>$('dlg').classList.add('hide');
  const del=$('fDel');if(del)del.onclick=()=>confirmar('Excluir este atendimento da agenda?','Excluir',async()=>{const {error}=await SB.from('agendamentos').delete().eq('id',a.id);if(error)return toast(error.message);AGS=AGS.filter(x=>x.id!==a.id);renderAgenda()});
  $('fOk').onclick=async()=>{
    const msg=$('fMsg');msg.textContent='';
    const data=$('fData').value,hora=$('fHora').value,pnome=$('fPac').value.trim(),tnome=$('fTut').value.trim();
    if(!data||!hora){msg.textContent='Preencha a data e a hora.';return}
    if(!pnome&&!tnome){msg.textContent='Preencha pelo menos o paciente ou o tutor.';return}
    const vTxt=$('fVal').value.trim().replace(/\./g,'').replace(',','.');const valor=vTxt===''?null:Number(vTxt);
    if(vTxt!==''&&isNaN(valor)){msg.textContent='Valor inválido. Use só números, ex.: 250,00';return}
    $('fOk').disabled=true;$('fOk').textContent='Salvando…';
    try{
      let cli=null;if(st.local==='clinica'&&$('fCli').value.trim()){const nm=$('fCli').value.trim();cli=CLIN.find(x=>x.nome.toLowerCase()===nm.toLowerCase());
        if(!cli){const r=await SB.from('clinicas').insert({nome:nm}).select().single();if(r.error)throw r.error;cli=r.data;CLIN.push(cli)}}
      let tut=null;if(tnome){tut=TUT.find(x=>x.nome.toLowerCase()===tnome.toLowerCase());const tel=$('fTel').value.trim(),mail=$('fMail').value.trim(),end=st.local==='domicilio'?$('fEnd').value.trim():'';
        if(!tut){const r=await SB.from('tutores').insert({nome:tnome,telefone:tel,email:mail,endereco:end}).select().single();if(r.error)throw r.error;tut=r.data;TUT.push(tut)}
        else if((tel&&tel!==tut.telefone)||(mail&&mail!==tut.email)||(end&&end!==tut.endereco)){const up={};if(tel)up.telefone=tel;if(mail)up.email=mail;if(end)up.endereco=end;await SB.from('tutores').update(up).eq('id',tut.id);Object.assign(tut,up)}}
      let pac=null;if(pnome){pac=PAC.find(x=>x.nome.toLowerCase()===pnome.toLowerCase()&&(x.tutor_id===(tut&&tut.id)||(!tut&&!x.tutor_id)));
        const dados={nome:pnome,especie:st.esp,sexo:st.sx,raca:$('fRaca').value.trim()||'SRD',nascimento:$('fNasc').value||null,tutor_id:tut?tut.id:null};
        if(!pac){const r=await SB.from('pacientes').insert(dados).select().single();if(r.error)throw r.error;pac=r.data;PAC.push(pac)}
        else{await SB.from('pacientes').update(dados).eq('id',pac.id);Object.assign(pac,dados)}}
      const [y,mo,dd]=data.split('-').map(Number),[hh,mi]=hora.split(':').map(Number);
      const row={inicio:new Date(y,mo-1,dd,hh,mi).toISOString(),duracao_min:+$('fDur').value,local_tipo:st.local,clinica_id:cli?cli.id:null,tutor_id:tut?tut.id:null,paciente_id:pac?pac.id:null,
        endereco:st.local==='domicilio'?$('fEnd').value.trim():'',exame:$('fExa').value.trim()||'Ultrassom abdominal total',vet_requisitante:$('fVet').value.trim(),suspeita:$('fSus').value.trim(),
        pagador:st.pag,plano:st.pag==='plano'?$('fPla').value.trim():'',valor,obs:$('fObs').value.trim()};
      if($('fSt'))row.status=$('fSt').value;
      const r=a.id?await SB.from('agendamentos').update(row).eq('id',a.id).select().single():await SB.from('agendamentos').insert(row).select().single();
      if(r.error)throw r.error;
      const i=AGS.findIndex(x=>x.id===r.data.id);if(i>=0)AGS[i]=r.data;else AGS.push(r.data);
      const conf=conflito(r.data);
      diaSel=data;$('dlg').classList.add('hide');renderAgenda();
      toast(conf?'Salvo. Atenção: esse horário encosta em outro atendimento ('+conf+').':'Atendimento salvo.',conf?6000:3000);
    }catch(err){msg.textContent=err.message||'Não consegui salvar.';$('fOk').disabled=false;$('fOk').textContent='Salvar'}
  };
}
function conflito(a){const i=new Date(a.inicio).getTime(),f=i+a.duracao_min*60000;const o=AGS.find(x=>x.id!==a.id&&x.status!=='cancelado'&&new Date(x.inicio).getTime()<f&&new Date(x.inicio).getTime()+x.duracao_min*60000>i);return o?hhmm(new Date(o.inicio)):''}

/* ---------- cadastros ---------- */
function renderCad(){
  const q=($('cadQ')&&$('cadQ').value||'').toLowerCase();
  const abas={tutores:'Tutores',pacientes:'Pacientes',clinicas:'Clínicas'};
  let rows=[];
  if(cadAba==='tutores')rows=TUT.map(t=>({id:t.id,t:t.nome,s:[t.telefone,t.endereco].filter(Boolean).join(' · '),x:PAC.filter(p=>p.tutor_id===t.id).map(p=>p.nome).join(', ')}));
  if(cadAba==='pacientes')rows=PAC.map(p=>({id:p.id,t:p.nome,s:[espLabel(p.especie,p.sexo),p.raca,idadeDe(p.nascimento)].filter(Boolean).join(' · '),x:(porId(TUT,p.tutor_id)||{}).nome||''}));
  if(cadAba==='clinicas')rows=CLIN.map(c=>({id:c.id,t:c.nome,s:[c.telefone,c.contato].filter(Boolean).join(' · '),x:c.cobranca==='mensal'?'Cobrança mensal':'Cobrança por exame'}));
  rows=rows.filter(r=>!q||(r.t+' '+r.s+' '+r.x).toLowerCase().includes(q));
  const foco=document.activeElement&&document.activeElement.id==='cadQ';
  $('vCad').innerHTML=`<div class="hero"><div style="flex:1 1 280px"><h2>Cadastros</h2><p>Tutores, pacientes e clínicas usados na agenda e nos laudos</p></div>
    <input class="search" id="cadQ" type="search" placeholder="Buscar" aria-label="Buscar no cadastro" value="${esc(q)}"></div>
   <div class="seg" id="cadAbas">${Object.keys(abas).map(k=>`<button data-c="${k}" class="${cadAba===k?'on':''}">${abas[k]} (${({tutores:TUT,pacientes:PAC,clinicas:CLIN})[k].length})</button>`).join('')}<button class="btn pri" id="cadNovo" style="margin-left:auto">+ Novo</button></div>
   <div class="cards">${rows.length?rows.map(r=>`<button class="lc" data-id="${esc(r.id)}"><b>${esc(r.t)}</b>${r.s?`<span class="mut">${esc(r.s)}</span>`:''}${r.x?`<span class="mut">${esc(r.x)}</span>`:''}</button>`).join(''):'<div class="empty">Nada por aqui ainda. Os cadastros também são criados sozinhos quando você agenda um atendimento.</div>'}</div>`;
  if(foco){const i=$('cadQ');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
  $('cadQ').oninput=renderCad;
  $('cadAbas').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cadAba=b.dataset.c;renderCad()}};
  $('cadNovo').onclick=()=>formCad(null);
  $('vCad').querySelector('.cards').onclick=e=>{const b=e.target.closest('[data-id]');if(b)formCad(b.dataset.id)};
}
function formCad(id){
  const tb=cadAba,arr={tutores:TUT,pacientes:PAC,clinicas:CLIN}[tb],o=id?porId(arr,id):{};
  const I=(k,l,o2='')=>`<label class="f">${l}<input data-k="${k}" value="${esc(o[k]??'')}" ${o2}></label>`;
  let campos='';
  if(tb==='tutores')campos=I('nome','Nome')+I('telefone','WhatsApp','type="tel"')+I('email','E-mail','type="email"')+I('endereco','Endereço')+I('obs','Observações');
  if(tb==='clinicas')campos=I('nome','Nome')+I('telefone','WhatsApp','type="tel"')+I('email','E-mail','type="email"')+I('contato','Contato')+I('endereco','Endereço')+`<label class="f">Cobrança<select data-k="cobranca"><option value="por_exame"${o.cobranca!=='mensal'?' selected':''}>Por exame</option><option value="mensal"${o.cobranca==='mensal'?' selected':''}>Mensal</option></select></label>`+I('obs','Observações');
  if(tb==='pacientes')campos=I('nome','Nome')+`<label class="f">Espécie<select data-k="especie"><option value="canina"${o.especie!=='felina'?' selected':''}>Cão</option><option value="felina"${o.especie==='felina'?' selected':''}>Gato</option></select></label><label class="f">Sexo<select data-k="sexo"><option value="M"${o.sexo!=='F'?' selected':''}>Macho</option><option value="F"${o.sexo==='F'?' selected':''}>Fêmea</option></select></label>`+I('raca','Raça')+I('nascimento','Nascimento','type="date"')+`<label class="f">Tutor<select data-k="tutor_id"><option value="">—</option>${TUT.map(t=>`<option value="${esc(t.id)}"${o.tutor_id===t.id?' selected':''}>${esc(t.nome)}</option>`).join('')}</select></label>`+I('obs','Observações');
  const hist=id?AGS.filter(a=>a.tutor_id===id||a.paciente_id===id||a.clinica_id===id).sort((a,b)=>a.inicio<b.inicio?1:-1).slice(0,8):[];
  dialogo(`<h3>${id?'Editar':'Novo'} ${({tutores:'tutor',pacientes:'paciente',clinicas:'clínica'})[tb]}</h3>${campos}
   ${hist.length?`<p class="mut" style="margin:0;font-weight:700">Atendimentos</p><div class="mut">${hist.map(a=>`<div>${new Date(a.inicio).toLocaleDateString('pt-BR')} · ${esc((porId(PAC,a.paciente_id)||{}).nome||'')} · ${esc(AST[a.status])}</div>`).join('')}</div>`:''}
   <p class="mut" id="cMsg" style="margin:0;color:var(--acc)"></p>
   <div class="row">${id&&ADMIN?`<button class="btn ghost" id="cDel" style="color:var(--acc);margin-right:auto">Excluir</button>`:''}<button class="btn ghost" id="cCan">Cancelar</button><button class="btn pri" id="cOk">Salvar</button></div>`,[]);
  $('dlgBox').querySelector('.row:last-child')?.remove();
  $('cCan').onclick=()=>$('dlg').classList.add('hide');
  const d=$('cDel');if(d)d.onclick=()=>confirmar('Excluir este cadastro?','Excluir',async()=>{const {error}=await SB.from(tb).delete().eq('id',id);if(error)return toast(error.message);await carregarCadastros();renderCad()});
  $('cOk').onclick=async()=>{const up={};$('dlgBox').querySelectorAll('[data-k]').forEach(e=>up[e.dataset.k]=e.value.trim());
    if(!up.nome){$('cMsg').textContent='Preencha o nome.';return}
    if('nascimento' in up&&!up.nascimento)up.nascimento=null;if('tutor_id' in up&&!up.tutor_id)up.tutor_id=null;
    const r=id?await SB.from(tb).update(up).eq('id',id):await SB.from(tb).insert(up);
    if(r.error){$('cMsg').textContent=r.error.message;return}
    $('dlg').classList.add('hide');await carregarCadastros();renderCad();toast('Cadastro salvo.')};
}
