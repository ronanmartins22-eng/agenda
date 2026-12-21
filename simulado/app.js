(function(){
'use strict';
const CHAVE='simulado-guyton-v1', app=document.getElementById('app');
let resp={}, indice=null, vez=0, obs=null;
// resp: { "c9-3": {e: alternativa escolhida (ou lista, nos itens V/F), ok: true/false} }. O id da questão nunca muda.
try{resp=JSON.parse(localStorage.getItem(CHAVE)||'{}')||{}}catch(e){}
function salvar(){
  try{localStorage.setItem(CHAVE,JSON.stringify(resp))}
  catch(e){alert('Não consegui salvar neste aparelho. Libere espaço ou saia da aba anônima.')}
}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function botao(cls,txt,fn){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function link(cls,txt,href){const a=el('a',cls,txt);a.href=href;return a}
function plural(n){return n+(n===1?' questão':' questões')}
async function json(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw new Error(url+' '+r.status);return r.json()}
const arquivo=n=>'capitulos/cap-'+String(n).padStart(2,'0')+'.json';
function feitasCap(n){const p='c'+n+'-';let f=0,ok=0;for(const k in resp)if(k.startsWith(p)){f++;if(resp[k].ok)ok++}return{f,ok}}
function barra(f,t){const b=el('div','barra'),i=el('i');i.style.width=(t?Math.min(100,f/t*100):0)+'%';b.append(i);return b}
// se o simulado estiver aberto em outra aba, uma não apaga o que a outra salvou
addEventListener('storage',e=>{if(e.key===CHAVE&&e.newValue)try{resp=JSON.parse(e.newValue)}catch(x){}});
const valido=e=>Number.isInteger(e)||(Array.isArray(e)&&e.length>0&&e.every(Number.isInteger));

/* ===== início ===== */
function inicio(){
  document.title=indice.titulo;
  const box=el('div','inicio');
  box.append(el('h1',null,indice.titulo),el('p','sub',indice.sub));
  const caps=indice.partes.flatMap(p=>p.capitulos), prontos=caps.filter(c=>c.total);
  if(!prontos.length)box.append(el('p','aviso','Ainda não há capítulos com questões. Assim que o primeiro entrar, ele aparece aqui.'));
  else{
    let f=0,ok=0,t=0;prontos.forEach(c=>{const x=feitasCap(c.n);f+=x.f;ok+=x.ok;t+=c.total});
    const r=el('div','resumo');r.append(el('span',null,f+' de '+plural(t)),el('span',null,f?Math.round(ok/f*100)+'% de acerto':'Nenhuma respondida'));
    box.append(barra(f,t),r);
  }
  indice.partes.forEach(p=>{
    const s=el('section','parte'),h=el('div');h.append(el('h2',null,p.nome));
    if(p.capitulos.filter(c=>c.total).length>1)h.append(link('btn','Fazer a parte toda','#/parte/'+p.id));
    const g=el('div','caps');
    p.capitulos.forEach(c=>{
      const a=c.total?link('cap',null,'#/cap/'+c.n):el('div','cap breve');
      a.append(el('b',null,c.n+'. '+c.nome));
      if(c.total){const x=feitasCap(c.n);a.append(barra(x.f,c.total),el('small',null,x.f?x.f+' de '+c.total+' feitas, '+x.ok+(x.ok===1?' acerto':' acertos'):plural(c.total)))}
      else a.append(el('small',null,'Em breve'));
      g.append(a);
    });
    s.append(h,g);box.append(s);
  });
  const d=el('div','dados'),bs=el('div');
  d.append(el('p',null,'Suas respostas ficam salvas neste aparelho e só são apagadas quando você toca em Reiniciar (ou limpa os dados do navegador). Para levar para outro aparelho, baixe o backup aqui e importe lá.'));
  const inp=el('input');inp.type='file';inp.accept='.json,application/json';inp.hidden=true;
  inp.addEventListener('change',async()=>{
    const arq=inp.files[0];inp.value='';if(!arq)return;
    try{
      const b=JSON.parse(await arq.text());
      if(b.app!==CHAVE||!b.resp||typeof b.resp!=='object')throw 0;
      for(const k in b.resp){const v=b.resp[k];if(/^c\d+-\d+$/.test(k)&&v&&valido(v.e))resp[k]={e:v.e,ok:v.ok===true}}
      salvar();rota();
    }catch(e){alert('Esse arquivo não é um backup do simulado.')}
  });
  bs.append(botao('btn','Baixar backup',()=>{
    const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:CHAVE,resp})],{type:'application/json'}));
    a.download='simulado-guyton-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }),botao('btn','Importar backup',()=>inp.click()),inp);
  d.append(bs);box.append(d);app.replaceChildren(box);
}

/* ===== simulado (um capítulo ou uma parte inteira) ===== */
function simulado(titulo,sub,grupos){
  document.title=titulo;
  const wrap=el('div','wrap'),lado=el('aside'),main=el('main'),veu=el('div','veu');
  const fecharMapa=()=>wrap.classList.remove('aberto');veu.addEventListener('click',fecharMapa);
  lado.append(el('h2',null,'Mapa das questões'));
  const placar=el('div','placar'),nums=['feitas','acertos','erros'].map((n,i)=>{const d=el('div',['','ok','er'][i]),b=el('b',null,'0');d.append(b,n);placar.append(d);return b});
  const bar=barra(0,1);lado.append(placar,bar);
  const topo=el('header','topo');
  topo.append(link(null,'← Todos os capítulos','#/'),el('h1',null,titulo),el('p',null,sub));main.append(topo);
  const cards=[];

  grupos.forEach(g=>{
    main.append(el('h2','secao',g.nome));
    const bl=el('div','grupo'),h=el('h3'),cont=el('span'),mapa=el('div','mapa');
    h.append(el('span',null,g.nome),cont);bl.append(h,mapa);lado.append(bl);
    const meus=[];
    g.qs.forEach(q=>{const c=questao(q,cards.length+1);cards.push(c);meus.push(c);main.append(c.no);mapa.append(c.pt)});
    g.contar=()=>{cont.textContent=meus.filter(c=>c.feita()).length+'/'+meus.length};
  });

  function questao(q,num){
    const vf=q.tipo==='vf',itens=q.tipo==='itens',ops=itens?[]:vf?['Verdadeiro','Falso']:q.o,letras=vf?'VF':'ABCDE';
    const no=el('section','q'),cab=el('div','cab'),ver=el('span','v');
    const id=el('span');id.append(el('b',null,'Questão '+num),vf||itens?' · Verdadeiro ou falso':'');cab.append(id,ver);
    no.append(cab);if(q.e)no.append(el('p','enun',q.e));no.append(el('p','perg',q.p));
    const pt=botao('pt',String(num),()=>{fecharMapa();ir(c)});
    const linhas=ops.map((txt,i)=>{
      const o=el('div','opc'),l=el('div','linha');
      const a=botao('alt',null,()=>{if(o.classList.contains('riscado'))riscar();else responder(i)});
      a.append(el('span','letra',letras[i]),el('span',null,txt));l.append(a);
      let x=null;
      function riscar(){const on=o.classList.toggle('riscado');x.textContent=on?'↺':'✕';x.setAttribute('aria-label',(on?'Desfazer o risco da ':'Riscar a ')+'alternativa '+letras[i])}
      if(!vf){x=botao('risca','✕',riscar);x.setAttribute('aria-label','Riscar a alternativa '+letras[i]);l.append(x)}
      o.append(l);no.append(o);return{o,a,x};
    });
    // itens: cada afirmativa recebe V ou F, e a correção vem de uma vez
    const marc=itens?q.it.map(()=>null):[],certa=e=>itens?q.it.every((x,i)=>e[i]===(x[1]?0:1)):e===q.c;
    let corr=null;
    const its=itens?q.it.map((x,i)=>{
      const o=el('div','item'),l=el('div'),g=el('div','vf');
      const bs=['V','F'].map((t,k)=>{const b=botao(null,t,()=>{marc[i]=k;pinta(k);const f=marc.filter(m=>m===null).length;corr.disabled=f>0;corr.textContent=f?'Corrigir (faltam '+f+')':'Corrigir'});b.setAttribute('aria-label',(k?'Falso':'Verdadeiro')+', item '+(i+1));b.setAttribute('aria-pressed','false');g.append(b);return b});
      const pinta=k=>bs.forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
      l.append(el('span',null,x[0]),g);o.append(l);no.append(o);return{o,bs,pinta};
    }):[];
    if(itens){corr=botao('btn pri corrigir','Corrigir (faltam '+q.it.length+')',()=>responder(marc.slice()));corr.disabled=true;no.append(corr)}
    function mostrar(e){
      const ok=certa(e);no.classList.add(ok?'ok':'er');pt.classList.add(ok?'ok':'er');
      ver.textContent=itens?(ok?'✔ ':'✘ ')+q.it.filter((x,i)=>e[i]===(x[1]?0:1)).length+' de '+q.it.length+' certos':ok?'✔ Você acertou':'✘ Você errou';
      if(corr)corr.remove();
      its.forEach((L,i)=>{
        const x=q.it[i],bom=e[i]===(x[1]?0:1),j=el('div','just');L.pinta(e[i]);L.bs.forEach(b=>b.disabled=true);
        L.o.classList.add(bom?'certo':'errado');j.append(el('b',null,bom?'✔ '+(x[1]?'Verdadeiro':'Falso'):'✘ Errou: é '+(x[1]?'verdadeiro':'falso')),x[2]);L.o.append(j);
      });
      linhas.forEach((L,i)=>{
        L.a.disabled=true;if(L.x)L.x.hidden=true;L.o.classList.remove('riscado');
        L.o.classList.add(i===q.c?'certa':i===e?'sua':'outra');
        const j=el('div','just');
        j.append(el('b',null,i===q.c?'✔ Correta':i===e?'✘ Sua resposta, incorreta':'✘ Incorreta'),i===q.c?q.ex:q.alt[i]);
        L.o.append(j);
      });
      if(q.pg)no.append(el('p','pag','Para revisar: apostila, página '+q.pg));
    }
    function responder(e){if(c.feita())return;resp[q.id]={e,ok:certa(e)};salvar();mostrar(e);atualizar()}
    const c={no,pt,id:q.id,feita:()=>!!resp[q.id]};
    const r=resp[q.id];
    // só mostra resposta que combina com a questão; nunca apaga nada sozinho
    if(r&&(itens?Array.isArray(r.e)&&r.e.length===q.it.length:r.e>=0&&r.e<ops.length)){r.ok=certa(r.e);mostrar(r.e)}
    return c;
  }
  function marcar(c){cards.forEach(k=>k.pt.classList.toggle('aqui',k===c))}
  function ir(c){c.no.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});marcar(c)}
  function atualizar(){
    const f=cards.filter(c=>c.feita()),ok=f.filter(c=>resp[c.id].ok).length;
    [f.length,ok,f.length-ok].forEach((v,i)=>nums[i].textContent=v);
    bar.firstChild.style.width=(cards.length?f.length/cards.length*100:0)+'%';
    grupos.forEach(g=>g.contar());prox.disabled=f.length===cards.length;
  }
  const ac=el('div','acoes'),prox=botao('btn pri','Próxima',()=>{const c=cards.find(k=>!k.feita());if(c){fecharMapa();ir(c)}}),re=botao('btn','Reiniciar',()=>{if(!confirm('Apagar todas as respostas de "'+titulo+'"? Não dá para desfazer.'))return;cards.forEach(c=>delete resp[c.id]);salvar();rota()});
  ac.append(prox,re);bar.after(ac);
  wrap.append(lado,veu,main,botao('btn abrir','☰ Mapa',()=>wrap.classList.add('aberto')));
  app.replaceChildren(wrap);atualizar();
  obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)marcar(cards.find(c=>c.no===e.target))}),{rootMargin:'-45% 0px -45% 0px'});
  cards.forEach(c=>obs.observe(c.no));
}

/* ===== rotas: #/  #/cap/9  #/parte/coracao ===== */
async function rota(){
  const minha=++vez;if(obs){obs.disconnect();obs=null}
  try{
    if(!indice)indice=await json('indice.json');
    const [,tipo,alvo]=location.hash.split('/');
    if(tipo==='cap'){
      const parte=indice.partes.find(p=>p.capitulos.some(c=>String(c.n)===alvo&&c.total));
      if(parte){const d=await json(arquivo(alvo));if(minha!==vez)return;
        simulado(d.n+'. '+d.nome,parte.nome,d.secoes.map(s=>({nome:s.nome,qs:s.qs})));scrollTo(0,0);return}
    }
    if(tipo==='parte'){
      const parte=indice.partes.find(p=>p.id===alvo),caps=parte?parte.capitulos.filter(c=>c.total):[];
      if(caps.length){const ds=await Promise.all(caps.map(c=>json(arquivo(c.n))));if(minha!==vez)return;
        simulado(parte.nome,caps.length===1?'1 capítulo':caps.length+' capítulos juntos',ds.map(d=>({nome:d.n+'. '+d.nome,qs:d.secoes.flatMap(s=>s.qs)})));scrollTo(0,0);return}
    }
    if(minha!==vez)return;inicio();scrollTo(0,0);
  }catch(e){
    if(minha!==vez)return;console.error(e);
    const b=el('div','inicio'),p=el('p','aviso','Não consegui carregar as questões. Confira a internet e tente de novo.');
    p.style.marginBottom='12px';b.append(p,botao('btn pri','Tentar de novo',rota));app.replaceChildren(b);
  }
}
addEventListener('hashchange',rota);rota();
// pede ao navegador para não limpar as respostas quando faltar espaço
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
