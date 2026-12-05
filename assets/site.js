'use strict';
const qs=(sel,root=document)=>root.querySelector(sel);
const qsa=(sel,root=document)=>[...root.querySelectorAll(sel)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const nav=qs('#main-nav'),menu=qs('.menu');
menu?.addEventListener('click',()=>{
  const open=menu.getAttribute('aria-expanded')==='true';
  menu.setAttribute('aria-expanded',String(!open)); menu.textContent=open?'Menu':'Close';nav?.classList.toggle('open',!open);
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.click();menu.focus();}});
if(!reduced.matches&&'IntersectionObserver' in window){
  document.documentElement.classList.add('motion-safe');
  const io=new IntersectionObserver((entries)=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('seen');io.unobserve(target);}}),{rootMargin:'0px 0px 24px 0px',threshold:.05});
  qsa('.reveal').forEach(node=>io.observe(node));
}
let audio,enabled=false;
try{enabled=sessionStorage.getItem('studio-sound')==='on';}catch{}
const sound=qs('.sound');
function showSound(){sound?.setAttribute('aria-pressed',String(enabled));sound?.setAttribute('aria-label',enabled?'Disable interface sound':'Enable interface sound');if(sound)qs('span',sound).textContent=enabled?'Sound on':'Sound off';}
function chime(high=false){
  if(!enabled)return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  try{
    audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
    const t=audio.currentTime;
    (high?[440,659.25]:[392,523.25]).forEach((freq,i)=>{
      const osc=audio.createOscillator(),amp=audio.createGain(),at=t+i*.049;
      osc.type='sine';osc.frequency.setValueAtTime(freq,at);amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(.046,at+.015);amp.gain.exponentialRampToValueAtTime(.0001,at+.22);osc.connect(amp).connect(audio.destination);osc.start(at);osc.stop(at+.23);
    });
  }catch{}
}
showSound();
sound?.addEventListener('click',()=>{
  enabled=!enabled;try{sessionStorage.setItem('studio-sound',enabled?'on':'off');}catch{}showSound();if(enabled)chime(true);
});
document.addEventListener('click',ev=>{if(ev.target instanceof Element&&ev.target.closest('.button,summary'))chime();});
qsa('.js-embed').forEach(btn=>btn.addEventListener('click',()=>{
  const cover=btn.closest('.post-cover'),url=new URL(btn.dataset.permalink);
  if(url.hostname!=='www.instagram.com'||!/^\/primary_school_teaching\/(p|reel)\/[A-Za-z0-9_-]+\/$/.test(url.pathname))return;
  const frame=document.createElement('iframe');
  frame.title=btn.getAttribute('aria-label')||'Public Instagram post';frame.src='https://www.instagram.com'+url.pathname.replace('/primary_school_teaching','')+'embed/captioned/';frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;
  cover.classList.add('is-embedded');cover.replaceChildren(frame);
}));
qsa('.js-map').forEach(btn=>btn.addEventListener('click',()=>{
  const box=btn.parentElement,u=new URL(box.dataset.src);
  if(u.hostname!=='maps.google.com')return;
  const f=document.createElement('iframe');f.title='Map of Wellawatte, Colombo 06';f.src=u.href;f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';
  box.classList.add('loaded');box.replaceChildren(f);
}));
const form=qs('#inquiry');
if(form){
  const draft=qs('#draft'),open=qs('#open'),copy=qs('#copy'),status=qs('#status');
  const idle=status.textContent;
  const pre=new URLSearchParams(location.search).get('subject');
  if(pre){const o=[...form.subject.options].find(x=>x.value===pre||x.text===pre);if(o)form.subject.value=o.value;}
  function build(){
    const fd=new FormData(form),g=fd.get('grade'),s=fd.get('subject');
    const p=(fd.get('parent')||'').trim(),nt=(fd.get('note')||'').trim();
    const lines=[`Hi Mrs. Raza, ${p?'I’m '+p+'. ':''}I’d like to ask about Cambridge tutoring. Could you share the current timetable, fees and availability?`,'',`School grade: ${g||'(not chosen yet)'}`,`Subject: ${s||'(not chosen yet)'}`,`Class format: ${fd.get('format')}`];
    if(nt)lines.push(`Note: ${nt}`);
    const text=lines.join('\n');
    draft.value=text;
    const url=new URL(form.dataset.wa);url.searchParams.set('text',text);open.href=url.toString();
    return text;
  }
  form.addEventListener('input',()=>{build();status.textContent=idle;});
  form.addEventListener('submit',ev=>ev.preventDefault());
  copy.addEventListener('click',async()=>{
    const text=build();let ok=false;
    try{await navigator.clipboard.writeText(text);ok=true;}catch{try{draft.removeAttribute('readonly');draft.select();ok=document.execCommand('copy');draft.setAttribute('readonly','');}catch{}}
    status.textContent=ok?'Copied. Paste it into WhatsApp yourself; nothing was sent.':'Couldn’t copy automatically. Select the draft text and copy it.';
    if(ok)chime(true);
  });
  build();
}
const canvas=qs('#sculpture');
const ctx=canvas?.getContext('2d');
if(ctx&&window.ResizeObserver){
  const panel=canvas.parentElement;
  let w=0,h=0,mx=0,my=0,ax=0,ay=0,shown=true,frameId=0,t0=0,spin=0,vel=0,drag=null;
  const TAU=Math.PI*2;
  const pal=[['#dfef87','#98ac56','#c1cf6b'],['#efebce','#a49f7d','#cfcaab'],['#a8c981','#5f864f','#86a768'],['#e5a283','#b77055','#cc8768']];
  const specs=[{r:1.18,th:.28,h:.11},{r:1.09,th:.23,h:.34},{r:1.04,th:.35,h:-.12},{r:1.19,th:.24,h:.21}];
  function vec(x,y,z){return {x,y,z};}
  function paint(t){
    if(!w||!h)return;
    const s=Math.min(w,h)*.286;
    ctx.clearRect(0,0,w,h);
    const px=w*.50,py=h*.495;
    const drift=reduced.matches?0:Math.sin(t*.00077)*.10;
    if(!t0&&t)t0=t;
    const k=reduced.matches?1:(t0?Math.min(1,(t-t0)/1700):0),ease=1-Math.pow(1-k,3),open=1-ease;
    const yaw=-.34+mx*.30+drift+spin+open*1.1,pitch=.74+my*.18+open*.25,roll=-.22+Math.cos(t*.00066)*.045;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    const proj=p=>{
      const x=p.x*cy-p.y*sy,y=p.x*sy+p.y*cy;
      const v=y*cp-p.z*sp,d=y*sp+p.z*cp;
      const a=x*cr-v*sr,b=x*sr+v*cr,f=4.6/(4.6-d);
      return {x:px+a*s*f,y:py+b*s*f,d};
    };
    function line(points,close=false){
      ctx.beginPath();points.forEach((p,k)=>k?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(close)ctx.closePath();
    }
    // Thin brass construction rings and softly illuminated coordinate points.
    ctx.lineWidth=1;
    [1.54,1.70].forEach((radius,i)=>{
      const orbit=Array.from({length:73},(_,n)=>{const angle=n/72*TAU;return proj(vec(Math.cos(angle)*radius,Math.sin(angle)*radius,-.18));});
      line(orbit);ctx.setLineDash(i?[2,5]:[]);ctx.strokeStyle=i?'#a9bd6647':'#a9bd665e';ctx.stroke();
    });ctx.setLineDash([]);
    for(let j=0;j<22;j++){
      const a=(j*2.399)+(reduced.matches?0:t*.000048),r=1.49+(j%5)*.052,z=-.24+Math.sin(j*3.2)*.22;
      const p=proj(vec(Math.cos(a)*r,Math.sin(a)*r,z));
      ctx.fillStyle=j%4===0?'#dff37cce':'#dce7ae65';ctx.beginPath();ctx.arc(p.x,p.y,j%4===0?1.55:.85,0,TAU);ctx.fill();
    }
    const faces=[], marks=[];
    function add(points,color,outline){const p=points.map(proj);faces.push({p,color,outline,d:p.reduce((n,q)=>n+q.d,0)/p.length});}
    specs.forEach(({r,th,h:z},n)=>{
      const a=n*Math.PI/2+.10,b=(n+1)*Math.PI/2-.10,m=(a+b)/2;
      const breathe=reduced.matches?0:.027*Math.sin(t*.0012+n*.93);
      const gap=.14+breathe+open*.55,ox=Math.cos(m)*gap,oy=Math.sin(m)*gap,zz=z+breathe*2;
      const radial=(a,r,z)=>vec(ox+r*Math.cos(a),oy+r*Math.sin(a),z);
      const floor=zz-th;
      const angles=Array.from({length:19},(_,i)=>a+(b-a)*i/18);
      const outerTop=angles.map(v=>radial(v,r,zz)),outerBottom=angles.map(v=>radial(v,r,floor));
      const centerTop=vec(ox,oy,zz),centerBottom=vec(ox,oy,floor);
      for(let i=0;i<18;i++)add([outerTop[i],outerBottom[i],outerBottom[i+1],outerTop[i+1]],pal[n][1],'');
      add([centerTop,centerBottom,outerBottom[0],outerTop[0]],pal[n][2],'#21352926');
      add([centerTop,centerBottom,outerBottom.at(-1),outerTop.at(-1)],pal[n][2],'#21352926');
      add([centerTop,...outerTop],pal[n][0],'#ffffdc5e');
      marks.push({p:proj(radial(m,r*.63,zz+.008)),n});
    });
    faces.sort((a,b)=>a.d-b.d).forEach(({p,color,outline})=>{
      line(p,true);ctx.fillStyle=color;ctx.fill();if(outline){ctx.strokeStyle=outline;ctx.lineWidth=.75;ctx.stroke();}
    });
    marks.forEach(({p,n})=>{
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(roll);ctx.font='bold '+Math.round(s*.102)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#253928d4';ctx.fillText('0'+(n+1),0,0);ctx.restore();
    });
  }
  function stop(){if(frameId)cancelAnimationFrame(frameId);frameId=0;}
  function loop(t){frameId=0;mx+=(ax-mx)*.055;my+=(ay-my)*.055;if(!drag){spin+=vel;vel*=.94;spin*=.985;}paint(t);if(!reduced.matches&&shown&&!document.hidden)frameId=requestAnimationFrame(loop);}
  function start(){if(!frameId){if(reduced.matches)paint(0);else if(shown&&!document.hidden)frameId=requestAnimationFrame(loop);}}
  function size(){const b=panel.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);w=b.width;h=b.height;canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);paint(0);if(w&&h)panel.classList.add('ready');start();}
  panel.addEventListener('pointermove',ev=>{if(reduced.matches||ev.pointerType==='touch')return;const b=panel.getBoundingClientRect();ax=2*(ev.clientX-b.left)/b.width-1;ay=2*(ev.clientY-b.top)/b.height-1;});
  panel.addEventListener('pointerleave',()=>{ax=0;ay=0;});
  panel.addEventListener('pointerdown',ev=>{if(reduced.matches)return;drag=ev.clientX;vel=0;panel.setPointerCapture?.(ev.pointerId);panel.classList.add('grab');});
  panel.addEventListener('pointermove',ev=>{if(drag===null)return;const d=(ev.clientX-drag)*.0075;drag=ev.clientX;spin+=d;vel=d;});
  const release=()=>{drag=null;panel.classList.remove('grab');};
  panel.addEventListener('pointerup',release);panel.addEventListener('pointercancel',release);
  new ResizeObserver(size).observe(panel);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(shown)start();else stop();}).observe(panel);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  reduced.addEventListener?.('change',()=>{stop();start();});
  size();
}
