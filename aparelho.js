// Guarda tudo neste aparelho (localStorage). Nada é enviado para a internet.
const aparelho=(()=>{
  const PRE='trajeto27:',ouv=new Set();
  const ler=p=>{const v=localStorage.getItem(PRE+p);return v===null?undefined:JSON.parse(v)};
  const chaves=()=>Object.keys(localStorage).filter(k=>k.startsWith(PRE)).map(k=>k.slice(PRE.length));
  const foto=p=>({id:p.split('/').pop(),exists:ler(p)!==undefined,data:()=>ler(p),metadata:{fromCache:false}});
  const avisa=p=>{for(const o of ouv)if(p===o.p||p.startsWith(o.p+'/'))o.f()};
  const ouvir=(p,ver)=>(f,erro)=>{const o={p,f:()=>{try{f(ver())}catch(e){erro?.(e)}}};ouv.add(o);queueMicrotask(o.f);return()=>ouv.delete(o)};
  const db={
    doc:p=>({set:async v=>{localStorage.setItem(PRE+p,JSON.stringify(v));avisa(p)},delete:async()=>{localStorage.removeItem(PRE+p);avisa(p)},onSnapshot:ouvir(p,()=>foto(p))}),
    collection:p=>({onSnapshot:ouvir(p,()=>({docs:chaves().filter(k=>k.startsWith(p+'/')).map(foto),metadata:{fromCache:false}}))})
  };
  async function entrega({filename,data}){
    const f=new File([data],filename,{type:data.type});
    if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});
    const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  const hojeTxt=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,0)).join('-')};
  const copia=()=>entrega({filename:`meu-trajeto-copia-${hojeTxt()}.json`,data:new Blob([JSON.stringify({app:'meu-trajeto-2027',v:1,docs:Object.fromEntries(chaves().map(k=>[k,ler(k)]))})],{type:'application/json'})});
  function restaura(txt){
    const c=JSON.parse(txt),e=c?.app==='meu-trajeto-2027'&&c.docs&&Object.entries(c.docs);
    if(!e||!e.every(([k,v])=>/^data\/users\/eu\/(cfg|lists\/(days|words)\/[\w-]+)$/.test(k)&&v&&typeof v==='object'))throw new Error('arquivo inválido');
    for(const[k,v]of e)localStorage.setItem(PRE+k,JSON.stringify(v));
    return e.length;
  }
  window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'eu'}:n==='downloads'?{save:entrega}:null};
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
    const f=arq.files[0];arq.value='';if(!f)return;const m=()=>document.getElementById('cmsg');
    try{const n=aparelho.restaura(await f.text());m().textContent=`Cópia restaurada: ${n} registros.`;setTimeout(()=>location.reload(),900)}
    catch{m().textContent='Este arquivo não é uma cópia do app. Nada foi alterado.'}
  });
  const inst=document.getElementById('inst'),app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  if(!app&&/iPhone|iPad/.test(navigator.userAgent))inst.hidden=false;
  document.getElementById('semi').addEventListener('click',()=>{inst.hidden=true});
}
