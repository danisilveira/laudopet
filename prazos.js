/* ===================== Prazo de 48h para finalizar o laudo ===================== */
const PRAZO_H=48;
const agDoLaudo=d=>AGS.find(a=>a.laudo_id===d.id)||(d.agId?AGS.find(a=>a.id===d.agId):null);
function prazoDe(d){const ag=agDoLaudo(d);const base=ag?new Date(ag.inicio).getTime():(d.criado||d.atualizado||Date.now());return base+PRAZO_H*3600e3}
function dur(ms){ms=Math.abs(ms);const h=Math.floor(ms/3600e3);if(h<1)return Math.max(1,Math.round(ms/60000))+' min';if(h<48)return h+'h';return Math.floor(h/24)+'d '+(h%24)+'h'}
function seloPrazo(fim,final,finEm){
  if(final){if(finEm&&Date.parse(finEm)>fim)return{c:'atr',t:'Finalizado com atraso'};return null}
  const r=fim-Date.now(),dt=new Date(fim);
  if(r<0)return{c:'atr',t:'Atrasado há '+dur(r)};
  if(r<12*3600e3)return{c:'vnc',t:'Vence em '+dur(r)};
  return{c:'ok',t:'Prazo '+String(dt.getDate()).padStart(2,'0')+'/'+String(dt.getMonth()+1).padStart(2,'0')+' '+hhmm(dt)};
}
const seloHtml=s=>s?`<span class="pz ${s.c}">${esc(s.t)}</span>`:'';
const seloLaudo=d=>seloPrazo(prazoDe(d),d.status==='final',d.finEm);
const seloAtend=a=>seloPrazo(new Date(a.inicio).getTime()+PRAZO_H*3600e3,false);
const semLaudoAtend=()=>{const agora=Date.now();return AGS.filter(a=>a.status!=='cancelado'&&a.status!=='faltou'&&!a.laudo_id&&new Date(a.inicio).getTime()<agora&&new Date(a.inicio).getTime()>agora-30*864e5)};
function situacaoPrazos(){
  const ab=LISTA.filter(d=>d.status!=='final').map(d=>({d,f:prazoDe(d)}));
  const at=[...ab.map(x=>x.f),...semLaudoAtend().map(a=>new Date(a.inicio).getTime()+PRAZO_H*3600e3)];
  const agora=Date.now();return{atrasados:at.filter(f=>f<agora).length,vencendo:at.filter(f=>f>=agora&&f-agora<12*3600e3).length}
}

/* lista de laudos: selo de prazo em cada card */
const _renderLista=renderLista;
renderLista=function(){_renderLista();document.querySelectorAll('#lista .lc[data-id]').forEach(b=>{const d=LISTA.find(x=>x.id===b.dataset.id);if(!d)return;const s=seloLaudo(d);if(s){const w=document.createElement('span');w.innerHTML=seloHtml(s);b.querySelector('.st').after(w.firstChild)}})};

/* editor: prazo no subtítulo */
const _titulo=titulo;
titulo=function(){_titulo();if(!cur)return;const s=seloLaudo(cur);let e=$('ePz');if(!e){e=document.createElement('span');e.id='ePz';$('eSub').after(e)}e.innerHTML=s?' '+seloHtml(s):''};

/* agenda: atendido sem laudo finalizado mostra o prazo */
const _cardAg2=cardAg;
cardAg=function(a){const h=_cardAg2(a);if(a.status==='cancelado'||a.status==='faltou'||new Date(a.inicio).getTime()>Date.now())return h;
  const d=a.laudo_id?LISTA.find(x=>x.id===a.laudo_id):null;const s=d?seloLaudo(d):seloAtend(a);if(!s)return h;
  return h.replace('<div class="aga">',`<p style="margin:6px 0 0">${seloHtml(s)}${d?'':' <span class="mut">laudo não iniciado</span>'}</p><div class="aga">`)};

/* início: alerta e selos, laudos ordenados pelo prazo */
const _renderInicio=renderInicio;
renderInicio=function(){
  _renderInicio();
  const V=$('vInicio');
  V.querySelectorAll('[data-l]').forEach(b=>{const d=LISTA.find(x=>x.id===b.dataset.l);if(d){const s=seloLaudo(d);if(s)b.querySelector('span').insertAdjacentHTML('beforeend',' '+seloHtml(s))}});
  V.querySelectorAll('[data-ag]').forEach(b=>{const a=AGS.find(x=>x.id===b.dataset.ag);if(a&&!a.laudo_id&&new Date(a.inicio).getTime()<Date.now())b.querySelector('span').insertAdjacentHTML('beforeend',' '+seloHtml(seloAtend(a)))});
  const s=situacaoPrazos();
  if(s.atrasados||s.vencendo){const el=document.createElement('div');el.className='alerta'+(s.atrasados?' atr':'');
    el.innerHTML=`<b>${s.atrasados?`${s.atrasados} laudo${s.atrasados>1?'s':''} fora do prazo de 48h`:''}${s.atrasados&&s.vencendo?' · ':''}${s.vencendo?`${s.vencendo} vence${s.vencendo>1?'m':''} nas próximas 12h`:''}</b><span>O laudo deve ser finalizado em até 48h após o atendimento.</span>`;
    V.querySelector('.hero').after(el)}
};
setInterval(()=>{if(MOD==='inicio'&&!$('vInicio').classList.contains('hide')&&$('dlg').classList.contains('hide'))renderInicio();else if(cur)titulo()},60000);
