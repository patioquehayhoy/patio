// Abre la página pública como visitante (sin sesión) y toma capturas; solo clics de la interfaz.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [,, url, out, espera='20000', ...acciones] = process.argv;
const PORT = 9333 + Math.floor(Math.random()*400);
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--window-size=1800,1200',`--remote-debugging-port=${PORT}`,'--user-data-dir='+process.cwd()+'/.chrome2','about:blank'], { stdio:'ignore' });
const dormir = ms => new Promise(r=>setTimeout(r,ms));
let ws, id=0; const pend=new Map();
const cmd=(method,params={})=>new Promise((res,rej)=>{const n=++id;pend.set(n,{res,rej});ws.send(JSON.stringify({id:n,method,params}));});
try {
  let t; for (let i=0;i<40;i++){ try { const r=await fetch(`http://127.0.0.1:${PORT}/json`); t=(await r.json()).find(x=>x.type==='page'); if(t) break; } catch{} await dormir(250); }
  ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id); m.error?p.rej(new Error(m.error.message)):p.res(m.result);} };
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Emulation.setDeviceMetricsOverride',{width:1800,height:1200,deviceScaleFactor:Number(process.env.DSF||1),mobile:false});
  await cmd('Page.navigate',{url}); await dormir(Number(espera));
  const foto=async n=>{const r=await cmd('Page.captureScreenshot',{format:'png'}); writeFileSync(n,Buffer.from(r.data,'base64')); console.log('foto',n);};
  const texto=async()=> (await cmd('Runtime.evaluate',{expression:'document.body.innerText',returnByValue:true})).result.value;
  let k=0;
  for (const a of acciones){
    const [q,...r]=a.split(':'); const v=r.join(':');
    if(q==='clic'){ const [x,y]=v.split(',').map(Number); for(const ty of ['mouseMoved','mousePressed','mouseReleased']) await cmd('Input.dispatchMouseEvent',{type:ty,x,y,button:ty==='mouseMoved'?'none':'left',clickCount:ty==='mouseMoved'?0:1}); }
    if(q==='texto'){ const r=await cmd('Runtime.evaluate',{expression:`(()=>{const e=[...document.querySelectorAll('a,button,[role=button],[role=menuitem],[role=option],li,span,div')].filter(x=>x.offsetParent&&x.innerText&&x.innerText.trim()===${JSON.stringify(v)}).pop(); if(!e) return null; const b=e.getBoundingClientRect(); return [b.x+b.width/2,b.y+b.height/2];})()`,returnByValue:true}); const p=r.result.value; console.log('busca',v,p); if(p){ for(const ty of ['mouseMoved','mousePressed','mouseReleased']) await cmd('Input.dispatchMouseEvent',{type:ty,x:p[0],y:p[1],button:ty==='mouseMoved'?'none':'left',clickCount:ty==='mouseMoved'?0:1}); } }
    if(q==='pag'){ const r=await cmd('Runtime.evaluate',{expression:`(()=>{const e=[...document.querySelectorAll('*')].filter(x=>x.children.length<=1&&x.innerText&&x.innerText.trim().endsWith(${JSON.stringify(v)})&&x.innerText.trim().length<=${JSON.stringify(v)}.length+4&&x.getBoundingClientRect().width>0).pop(); if(!e) return null; e.scrollIntoView({block:'center'}); const b=e.getBoundingClientRect(); return [b.x+b.width/2,b.y+b.height/2,e.innerText];})()`,returnByValue:true}); const p=r.result.value; console.log('página',v,p); if(p){ await dormir(300); for(const ty of ['mouseMoved','mousePressed','mouseReleased']) await cmd('Input.dispatchMouseEvent',{type:ty,x:p[0],y:p[1],button:ty==='mouseMoved'?'none':'left',clickCount:ty==='mouseMoved'?0:1}); } }
    if(q==='capa'){ const [nom,idx='0']=v.split('#'); const r=await cmd('Runtime.evaluate',{expression:`(()=>{const a=[...document.querySelectorAll('*')].filter(x=>{const b=x.getBoundingClientRect();return x.children.length===0&&x.textContent.trim()===${JSON.stringify(nom)}&&b.x<240&&b.width>0;}); const e=a[${Number(idx)}]; if(!e) return {n:a.length}; e.scrollIntoView({block:'center'}); const b=e.getBoundingClientRect(); return {n:a.length,p:[b.x+Math.min(b.width/2,20),b.y+b.height/2]};})()`,returnByValue:true}); const p=r.result.value; if(p&&p.p){ await dormir(250); const r2=await cmd('Runtime.evaluate',{expression:`(()=>{const a=[...document.querySelectorAll('*')].filter(x=>{const b=x.getBoundingClientRect();return x.children.length===0&&x.textContent.trim()===${JSON.stringify(nom)}&&b.x<240&&b.width>0;}); const e=a[${Number(idx)}]; const b=e.getBoundingClientRect(); return [b.x+Math.min(b.width/2,20),b.y+b.height/2];})()`,returnByValue:true}); const c2=r2.result.value; for(const ty of ['mouseMoved','mousePressed','mouseReleased']) await cmd('Input.dispatchMouseEvent',{type:ty,x:c2[0],y:c2[1],button:ty==='mouseMoved'?'none':'left',clickCount:ty==='mouseMoved'?0:1}); await dormir(1300);} else console.log('sin capa',nom,p); }
    if(q==='insp'){ const t=(await texto()).replace(/\s+/g,' '); const i=t.indexOf('Comments '); const j=t.indexOf('Export Export as'); console.log('\n■',v,'→',t.slice(i+9,j>0?j:i+1500).replace(/border-box.*?CSS/,' CSS')); }
    if(q==='escribe'){ await cmd('Input.insertText',{text:v}); await dormir(1500); }
    if(q==='lineas'){ const t=(await texto()).split('\n').map(x=>x.trim()).filter(x=>new RegExp(v).test(x)); console.log([...new Set(t)].sort().join('\n')); }
    if(q==='buscar'){ for(const ty of ['mouseMoved','mousePressed','mouseReleased']) await cmd('Input.dispatchMouseEvent',{type:ty,x:110,y:118,button:ty==='mouseMoved'?'none':'left',clickCount:ty==='mouseMoved'?0:1}); await dormir(400); await cmd('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',modifiers:4,commands:['selectAll']}); await cmd('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',modifiers:4}); await cmd('Input.insertText',{text:v}); await dormir(2500); }
    if(q==='rueda'){ const [x,y,dx,dy]=v.split(',').map(Number); await cmd('Input.dispatchMouseEvent',{type:'mouseWheel',x,y,deltaX:dx,deltaY:dy}); }
    if(q==='tecla'){ await cmd('Input.dispatchKeyEvent',{type:'keyDown',key:v,text:v.length===1?v:undefined}); await cmd('Input.dispatchKeyEvent',{type:'keyUp',key:v}); }
    if(q==='espera'){ await dormir(Number(v)); }
    if(q==='foto'){ await foto(`${out}-${v||k++}.png`); }
    if(q==='leer'){ console.log('TEXTO',(await texto()).replace(/\s+/g,' ').slice(0,Number(v)||3000)); }
    if(q==='html'){ const r=await cmd('Runtime.evaluate',{expression:'document.documentElement.outerHTML',returnByValue:true}); writeFileSync(v,r.result.value); }
  }
} catch(e){ console.log('error',e.message); }
try{ ws&&ws.close(); }catch{}
c.kill('SIGTERM'); await dormir(400); process.exit(0);
