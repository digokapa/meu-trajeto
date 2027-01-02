// Guarda tudo neste aparelho (localStorage). Nada é enviado para a internet.
const aparelho=(()=>{
  const PRE='trajeto27:',U='data/users/eu/',ouv=new Set();
  const ler=p=>{const v=localStorage.getItem(PRE+p);return v===null?undefined:JSON.parse(v)},por=(p,v)=>localStorage.setItem(PRE+p,JSON.stringify(v));
  const chaves=()=>Object.keys(localStorage).filter(k=>k.startsWith(PRE+'data/')).map(k=>k.slice(PRE.length)),de=p=>chaves().filter(k=>k.startsWith(U+p));
  const foto=p=>({id:p.split('/').pop(),exists:ler(p)!==undefined,data:()=>ler(p),metadata:{fromCache:false}});
  const avisa=p=>{for(const o of ouv)if(p===o.p||p.startsWith(o.p+'/'))o.f()};
  const ouvir=(p,ver)=>(f,erro)=>{const o={p,f:()=>{try{f(ver())}catch(e){erro?.(e)}}};ouv.add(o);queueMicrotask(o.f);return()=>ouv.delete(o)};
  const db={
    doc:p=>({set:async v=>{por(p,v);avisa(p)},delete:async()=>{localStorage.removeItem(PRE+p);avisa(p)},onSnapshot:ouvir(p,()=>foto(p))}),
    collection:p=>({onSnapshot:ouvir(p,()=>({docs:chaves().filter(k=>k.startsWith(p+'/')).map(foto),metadata:{fromCache:false}}))})
  };
  async function entrega({filename,data}){
    const f=new File([data],filename,{type:data.type});
    if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});
    const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  const iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,0)).join('-'),hoje=()=>iso(new Date());
  const copia=()=>entrega({filename:`meu-trajeto-copia-${hoje()}.json`,data:new Blob([JSON.stringify({app:'meu-trajeto-2027',v:2,docs:Object.fromEntries(chaves().map(k=>[k,ler(k)]))})],{type:'application/json'})});

  /* Passa o que foi marcado na versão anterior para a nova. Os registros antigos continuam guardados, sem mudança. */
  const MAPA={'m-palavra':'palavra','m-mov':'treino','m-comida':'prato','m-leitura':'leitura','m-sono':'sono',habilidade:'estudo',redes:'story',maior:'cama',comunhao:'igreja',comida:'preparo',dinheiro:'contas',revisao:'plano'},para=i=>MAPA[i]||i;
  const INICIO=[['sfdlh8nu90','consulta','fis','Marcar a consulta médica','2027-01-04'],['sa94cierq1','sala','fis','Ver onde e em que horário vou treinar','2027-01-02'],['sy3zf5ajm2','board','fis','Revisar o longboard e separar a proteção','2027-01-02'],['sbdac903c3','medidas','fis','Anotar peso e cintura iniciais','2027-01-03'],['sz9tlejuk4','cadastro','fin','Cadastrar as contas fixas e os vencimentos','2027-01-02'],['sbz3uk6gw5','caderno','fe','Separar a Bíblia e o caderno','2027-01-03'],['sqbapozse7','carregador','cas','Tirar o carregador do quarto','2027-01-03'],['s0druedfb8','pares','pes','Combinar quem me discipula e quem eu acompanho','2027-01-02'],['svhvxpqm29','mercado','ali','Mercado e primeiro preparo da semana','2027-01-03']];
  const ZELO=[['zq7m2kx81a','Trocar a roupa de cama',14],['zp4v9ct62b','Limpar a geladeira',30],['zh8w3rn57c','Organizar um armário ou gaveta',30],['zj1y6ds40d','Limpar o forno',60]];
  function migra(){
    if(localStorage.getItem(PRE+'versao')==='4')return;
    const c=ler(U+'cfg')||{},L=U+'lists/',item=(id,v)=>{if(ler(L+'itens/'+id)===undefined)por(L+'itens/'+id,{c:Date.now(),...v})};
    for(const k of de('lists/days/')){
      const s=k.split('/').pop(),x=ler(k)||{},n=ler(L+'dias/'+s)||{},ck={},mot={};
      for(const i in x.done||{})if(x.done[i])ck[para(i)]=1;for(const i in x.pq||{})mot[para(i)]=x.pq[i];
      const o={...(x.peso?{peso:x.peso}:{}),...(x.hard?{hard:true}:{}),...n,ck:{...ck,...n.ck}};if(Object.keys(mot).length)o.mot={...mot,...n.mot};por(L+'dias/'+s,o);
      for(const[q,t]of[['verso','O que ficou da Palavra'],['nota','Uma linha sobre o dia'],['adiada','O que eu estava adiando']])if((x[q]||'').trim())item(`v${q}-${s}`,{k:'nota',t,s:x[q].trim(),d:s});
    }
    for(const k of de('lists/words/')){const w=ler(k);if(w?.w)item('w'+k.split('/').pop(),{k:'palavra',t:w.w,s:w.s||'',f:'',r:hoje(),d:w.d||''})}
    for(const a of c.contas||[])item('b'+a.id,{k:'fixo',t:a.n,v:0,dia:+a.dia,s:'-',pg:{}});
    for(const[id,p,a,t,d]of INICIO)item(id,{k:'tarefa',a,t,d,f:c.prep?.[p]?d:''});
    for(const[id,t,n]of ZELO)item(id,{k:'zelo',t,n,u:''});
    const liv={};for(let i=0;i<6;i++){const p=+c.pag?.[i]||0,n=+c.tot?.[i]||0;if(c.fim?.[i])liv[i]={p:n||1,n:n||1};else if(p||n)liv[i]={p,n}}
    const off={};for(const i in c.off||{})if(c.off[i])off[para(i)]=c.off[i];
    const minhas=(c.minhas||[]).map(m=>({...m,a:m.a||'pes'}));if(c.cel===0||c.cel===6)minhas.push({id:'celula-fds',t:'Célula',h:'19:00',dias:[c.cel],a:'fe',de:hoje()});
    const v={liv,off,minhas};for(const k of['nome','par','marca','dia','peso0','fotos'])if(c[k])v[k]=c[k];if(c.cel>0&&c.cel<6)v.cel=c.cel;
    por(L+'cfg/main',{...v,...ler(L+'cfg/main')});localStorage.setItem(PRE+'versao','4');
  }
  const limpa=v=>typeof v==='string'?v.replace(/</g,'‹'):Array.isArray(v)?v.map(limpa):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[limpa(k).replace(/["'>]/g,''),limpa(x)])):v;
  function restaura(txt){
    const c=JSON.parse(txt),e=c?.app==='meu-trajeto-2027'&&c.docs&&Object.entries(c.docs);
    if(!e||!e.every(([k,v])=>/^data\/users\/eu\/(cfg|lists\/(days|words|dias|itens|cfg)\/[\w-]+)$/.test(k)&&v&&typeof v==='object'))throw new Error('arquivo inválido');
    let n=0;for(const[k,v0]of e){const v=limpa(v0),t=ler(k);
      if(c.junta){if(t===undefined)por(k,v);else if(k.endsWith('cfg/main'))por(k,{...v,...t});else if(t.k==='tarefa'&&!t.f)por(k,{...v,f:t.f||v.f});else continue}else por(k,v);n++}
    if(!c.junta&&c.v!==2)localStorage.removeItem(PRE+'versao');
    return n;
  }
  try{migra()}catch(e){console.error(e)}
  window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'eu'}:null};
  return{copia,restaura};
})();
{
  navigator.storage?.persist?.().catch(()=>{});
  if('serviceWorker'in navigator){
    const tinha=navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))location.reload()});
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
  const arq=document.getElementById('arq');
  arq.addEventListener('change',async()=>{
    const f=arq.files[0];arq.value='';if(!f)return;const m=t=>{const e=document.getElementById('cmsg');if(e)e.textContent=t};
    try{const n=aparelho.restaura(await f.text());m(`Cópia trazida: ${n} registros.`);setTimeout(()=>location.reload(),900)}
    catch{m('Este arquivo não é uma cópia do app. Nada foi alterado.')}
  });
  const inst=document.getElementById('inst'),app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  if(!app&&/iPhone|iPad/.test(navigator.userAgent))inst.hidden=false;
  document.getElementById('semi').addEventListener('click',()=>{inst.hidden=true});
}
