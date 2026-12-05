'use strict';
const qs=(s,r=document)=>r.querySelector(s);
const qsa=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>1-Math.pow(1-t,3);
const TAU=Math.PI*2;

/* ---------- header, menu, reveal ---------- */
const bar=qs('.bar'),nav=qs('#main-nav'),menu=qs('.menu');
const onScroll=()=>bar?.classList.toggle('scrolled',scrollY>24);
onScroll();addEventListener('scroll',onScroll,{passive:true});
menu?.addEventListener('click',()=>{const o=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!o));menu.textContent=o?'Menu':'Close';nav?.classList.toggle('open',!o);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.click();menu.focus();}});
if(!reduced.matches&&'IntersectionObserver' in window){
  document.documentElement.classList.add('motion-safe');
  const io=new IntersectionObserver(es=>es.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('seen');io.unobserve(target);}}),{rootMargin:'0px 0px -6% 0px',threshold:.06});
  qsa('.reveal').forEach(n=>io.observe(n));
}

/* ---------- sound (off by default) ---------- */
let audio,enabled=false;
try{enabled=sessionStorage.getItem('studio-sound')==='on';}catch{}
const sound=qs('.sound');
function showSound(){sound?.setAttribute('aria-pressed',String(enabled));sound?.setAttribute('aria-label',enabled?'Disable interface sound':'Enable interface sound');if(sound)qs('span',sound).textContent=enabled?'Sound on':'Sound off';}
function tone(freqs,step,gain,len){
  if(!enabled)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});const t=audio.currentTime;
    freqs.forEach((f,i)=>{const o=audio.createOscillator(),a=audio.createGain(),at=t+i*step;o.type='sine';o.frequency.setValueAtTime(f,at);a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(gain,at+.012);a.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(a).connect(audio.destination);o.start(at);o.stop(at+len+.02);});}catch{}
}
const chime=(high=false)=>tone(high?[440,659.25]:[392,523.25],.049,.046,.22);
const tick=()=>tone([880],0,.02,.07);
showSound();
sound?.addEventListener('click',()=>{enabled=!enabled;try{sessionStorage.setItem('studio-sound',enabled?'on':'off');}catch{}showSound();if(enabled)chime(true);});
document.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('.btn,summary'))chime();});

/* ---------- tilt, magnetic buttons, parallax ---------- */
if(!reduced.matches&&fine.matches){
  qsa('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateX(${(-y*7).toFixed(2)}deg) rotateY(${(x*9).toFixed(2)}deg) translateY(-4px)`;});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});
  });
  qsa('.mag').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${((e.clientX-r.left-r.width/2)*.22).toFixed(1)}px,${((e.clientY-r.top-r.height/2)*.32).toFixed(1)}px)`;});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});
  });
}
const par=qsa('[data-parallax]');
if(par.length&&!reduced.matches){
  let q=0;const run=()=>{q=0;const vh=innerHeight;par.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;el.style.transform=`translateY(${(((r.top+r.height/2)-vh/2)/vh*-34).toFixed(1)}px)`;});};
  addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(run);},{passive:true});run();
}

/* ---------- embeds, map ---------- */
qsa('.js-embed').forEach(btn=>btn.addEventListener('click',()=>{
  const cover=btn.closest('.post-cover'),url=new URL(btn.dataset.permalink);
  if(url.hostname!=='www.instagram.com'||!/^\/primary_school_teaching\/(p|reel)\/[A-Za-z0-9_-]+\/$/.test(url.pathname))return;
  const f=document.createElement('iframe');
  f.title=btn.getAttribute('aria-label')||'Public Instagram post';
  f.src='https://www.instagram.com'+url.pathname.replace('/primary_school_teaching','')+'embed/captioned/';
  f.loading='lazy';f.referrerPolicy='strict-origin-when-cross-origin';f.allowFullscreen=true;
  cover.classList.add('is-embedded');cover.replaceChildren(f);
}));
qsa('.js-map').forEach(btn=>btn.addEventListener('click',()=>{
  const box=btn.closest('.map'),u=new URL(box.dataset.src);if(u.hostname!=='maps.google.com')return;
  const f=document.createElement('iframe');f.title='Map of Wellawatte, Colombo 06';f.src=u.href;f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';
  box.classList.add('loaded');box.replaceChildren(f);
}));

/* ---------- WhatsApp lead form (opens WhatsApp, sends nothing itself) ---------- */
const form=qs('#inquiry');
if(form){
  const draft=qs('#draft'),open=qs('#open'),copy=qs('#copy'),status=qs('#status'),idle=status.textContent;
  const pre=new URLSearchParams(location.search).get('subject');
  if(pre){const o=[...form.subject.options].find(x=>x.value===pre||x.text===pre);if(o)form.subject.value=o.value;}
  function build(){
    const fd=new FormData(form),g=fd.get('grade'),s=fd.get('subject'),p=(fd.get('parent')||'').trim(),nt=(fd.get('note')||'').trim();
    const lines=[`Hi Mrs. Raza, ${p?'I’m '+p+'. ':''}I’d like to ask about Cambridge tutoring. Could you share the current timetable, fees and availability?`,'',`School grade: ${g||'(not chosen yet)'}`,`Subject: ${s||'(not chosen yet)'}`,`Class format: ${fd.get('format')}`];
    if(nt)lines.push(`Note: ${nt}`);
    const text=lines.join('\n');draft.value=text;
    const url=new URL(form.dataset.wa);url.searchParams.set('text',text);open.href=url.toString();return text;
  }
  form.addEventListener('input',()=>{build();status.textContent=idle;});
  form.addEventListener('submit',e=>e.preventDefault());
  copy.addEventListener('click',async()=>{
    const text=build();let ok=false;
    try{await navigator.clipboard.writeText(text);ok=true;}catch{try{draft.removeAttribute('readonly');draft.select();ok=document.execCommand('copy');draft.setAttribute('readonly','');}catch{}}
    status.textContent=ok?'Copied. Paste it into WhatsApp yourself; nothing was sent.':'Couldn’t copy automatically. Select the draft text and copy it.';
    if(ok)chime(true);
  });
  build();
}

/* ---------- canvas stage helper ---------- */
function makeStage(panel,canvas,draw){
  const ctx=canvas.getContext('2d');if(!ctx||!window.ResizeObserver)return null;
  let w=0,h=0,shown=true,fid=0;
  const api={ctx,get w(){return w},get h(){return h},paint(t=performance.now()){if(w&&h)draw(ctx,w,h,t);}};
  function loop(t){fid=0;draw(ctx,w,h,t);if(!reduced.matches&&shown&&!document.hidden)fid=requestAnimationFrame(loop);}
  function start(){if(fid)return;if(reduced.matches){api.paint(1e4);}else if(shown&&!document.hidden)fid=requestAnimationFrame(loop);}
  function stop(){if(fid)cancelAnimationFrame(fid);fid=0;}
  function size(){const b=panel.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);w=b.width;h=b.height;canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));ctx.setTransform(d,0,0,d,0,0);if(w&&h){api.paint(reduced.matches?1e4:performance.now());panel.classList.add('ready');}start();}
  new ResizeObserver(size).observe(panel);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{shown=e.isIntersecting;shown?start():stop();}).observe(panel);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  reduced.addEventListener?.('change',()=>{stop();start();});
  size();return api;
}

/* ---------- hero: fractions sculpture, orbiting subject badges, floating solids ---------- */
(function hero(){
  const canvas=qs('#sculpture');if(!canvas)return;
  const panel=canvas.parentElement;
  let mx=0,my=0,ax=0,ay=0,spin=0,vel=0,drag=null,moved=0,hover=-1,t0=0,hits=[],over=false,slow=1,oa=0,lastT=0;
  const pal=[['#dfef87','#98ac56','#c1cf6b'],['#efebce','#a49f7d','#cfcaab'],['#a8c981','#5f864f','#86a768'],['#e5a283','#b77055','#cc8768']];
  const specs=[{r:1.18,th:.28,h:.11},{r:1.09,th:.23,h:.34},{r:1.04,th:.35,h:-.12},{r:1.19,th:.24,h:.21}];
  const badges=[{label:'Maths',href:'classes.html#maths',g:'÷'},{label:'English',href:'classes.html#english',g:'Aa'},{label:'Science',href:'classes.html#science',g:'flask'}];
  const L=(()=>{const v=[-.45,-.55,.7],n=Math.hypot(...v);return v.map(x=>x/n);})();
  const CUBE={v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],f:[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]]};
  const OCTA={v:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]};
  const solids=[{m:CUBE,a:.5,r:1.38,z:.58,s:.11,c:[222,243,124],sp:.0004},{m:OCTA,a:2.2,r:1.34,z:-.46,s:.13,c:[240,163,116],sp:-.0003},{m:CUBE,a:3.6,r:1.46,z:.1,s:.08,c:[239,235,206],sp:.0005},{m:OCTA,a:5.1,r:1.4,z:.52,s:.09,c:[168,201,129],sp:-.00045},{m:CUBE,a:1.3,r:1.5,z:-.2,s:.07,c:[222,243,124],sp:.0006}];
  const rot=(p,rx,ry,rz)=>{let [x,y,z]=p,c,s;c=Math.cos(rx);s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(rz);s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];return [x,y,z];};
  function flask(ctx,x,y,r,col){ctx.save();ctx.translate(x,y);ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.4,r*.12);ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-r*.2,-r*.5);ctx.lineTo(-r*.2,-r*.08);ctx.lineTo(-r*.52,r*.46);ctx.lineTo(r*.52,r*.46);ctx.lineTo(r*.2,-r*.08);ctx.lineTo(r*.2,-r*.5);ctx.moveTo(-r*.3,-r*.5);ctx.lineTo(r*.3,-r*.5);ctx.moveTo(-r*.34,r*.18);ctx.lineTo(r*.34,r*.18);ctx.stroke();ctx.restore();}
  function draw(ctx,w,h,t){
    const s=Math.min(w,h)*.255,px=w/2,py=h*.5,still=reduced.matches;
    if(!still&&!t0&&t>50)t0=t;
    const k=still?1:(t0?clamp((t-t0)/1900):0),open=1-ease(k);
    const dt=lastT?Math.min(50,t-lastT):16;lastT=t;slow+=((over?.08:1)-slow)*.08;if(!still)oa+=dt*.00016*slow;
    if(!drag){spin+=vel;vel*=.94;spin*=.987;}
    const sc=still?0:clamp(scrollY/Math.max(1,innerHeight));
    const drift=still?0:Math.sin(t*.00077)*.1;
    const yaw=-.34+mx*.3+drift+spin+open*1.15+sc*.9,pitch=.74+my*.18+open*.28-sc*.14,roll=-.22+(still?0:Math.cos(t*.00066)*.045);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    const proj=(x0,y0,z0)=>{const x=x0*cy-y0*sy,y=x0*sy+y0*cy,v=y*cp-z0*sp,d=y*sp+z0*cp,a=x*cr-v*sr,b=x*sr+v*cr,f=4.6/(4.6-d);return {x:px+a*s*f,y:py+b*s*f,d,f};};
    ctx.clearRect(0,0,w,h);
    ctx.lineWidth=1;
    [1.54,1.70].forEach((R,i)=>{ctx.beginPath();for(let n=0;n<=72;n++){const a=n/72*TAU,p=proj(Math.cos(a)*R,Math.sin(a)*R,-.18);n?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.setLineDash(i?[2,5]:[]);ctx.strokeStyle=i?'rgba(169,189,102,.3)':'rgba(169,189,102,.4)';ctx.stroke();});ctx.setLineDash([]);
    for(let j=0;j<26;j++){const a=j*2.399+(still?0:t*.00005),r=1.8+(j%5)*.06,z=-.3+Math.sin(j*3.2)*.3,p=proj(Math.cos(a)*r,Math.sin(a)*r,z);ctx.fillStyle=j%4===0?'rgba(223,243,124,.8)':'rgba(220,231,174,.4)';ctx.beginPath();ctx.arc(p.x,p.y,j%4===0?1.6:.9,0,TAU);ctx.fill();}
    const items=[];
    const poly=(pts,color,outline)=>{const p=pts.map(q=>proj(q[0],q[1],q[2]));items.push({p,color,outline,d:p.reduce((n,q)=>n+q.d,0)/p.length});};
    const marks=[];
    specs.forEach(({r,th,h:z},n)=>{
      const a=n*Math.PI/2+.1,b=(n+1)*Math.PI/2-.1,m=(a+b)/2,br=still?0:.027*Math.sin(t*.0012+n*.93),gap=.14+br+open*.55,ox=Math.cos(m)*gap,oy=Math.sin(m)*gap,zz=z+br*2,fl=zz-th;
      const ang=Array.from({length:19},(_,i)=>a+(b-a)*i/18),R=(an,rr,zv)=>[ox+rr*Math.cos(an),oy+rr*Math.sin(an),zv];
      const top=ang.map(v=>R(v,r,zz)),bot=ang.map(v=>R(v,r,fl)),ct=[ox,oy,zz],cb=[ox,oy,fl];
      for(let i=0;i<18;i++)poly([top[i],bot[i],bot[i+1],top[i+1]],pal[n][1]);
      poly([ct,cb,bot[0],top[0]],pal[n][2],'rgba(33,53,41,.15)');poly([ct,cb,bot.at(-1),top.at(-1)],pal[n][2],'rgba(33,53,41,.15)');
      poly([ct,...top],pal[n][0],'rgba(255,255,220,.37)');
      const mp=R(m,r*.63,zz+.008);marks.push({p:proj(mp[0],mp[1],mp[2]),n});
    });
    solids.forEach((o,i)=>{
      const a=o.a+(still?0:t*o.sp*(1+open*3)),bob=still?0:Math.sin(t*.001+i*1.7)*.07,cx=Math.cos(a)*(o.r+open*.6),cyy=Math.sin(a)*(o.r+open*.6),cz=o.z+bob;
      const rx=(still?i:t*.0006*(1+i*.2))+i,ry=(still?i*.7:t*.0009)+i*.5,rz=i;
      const vs=o.m.v.map(v=>rot(v,rx,ry,rz));
      o.m.f.forEach(fc=>{
        const A=vs[fc[0]],B=vs[fc[1]],C=vs[fc[2]],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const nl=Math.hypot(...n)||1;n=n.map(x=>x/nl);
        const cen=fc.reduce((q,j)=>[q[0]+vs[j][0],q[1]+vs[j][1],q[2]+vs[j][2]],[0,0,0]);if(n[0]*cen[0]+n[1]*cen[1]+n[2]*cen[2]<0)n=n.map(x=>-x);
        const lit=.42+.58*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]),col=`rgb(${o.c.map(x=>Math.round(x*lit)).join(',')})`;
        poly(fc.map(j=>[cx+vs[j][0]*o.s,cyy+vs[j][1]*o.s,cz+vs[j][2]*o.s]),col,'rgba(255,255,255,.18)');
      });
    });
    const bs=[];
    badges.forEach((bd,i)=>{const a=oa+i*TAU/3+.4,p=proj(Math.cos(a)*(1.58+open*.5),Math.sin(a)*(1.58+open*.5),.06+(still?0:Math.sin(t*.0011+i*2)*.05));items.push({badge:i,p,d:p.d});});
    items.sort((a,b)=>a.d-b.d);
    hits=[];
    items.forEach(it=>{
      if(it.badge!==undefined){
        const i=it.badge,p=it.p,r=s*.27*p.f*(hover===i?1.16:1),near=clamp((p.d+1.8)/3.6);
        ctx.save();ctx.globalAlpha=.55+.45*near;
        ctx.shadowColor='rgba(222,243,124,.55)';ctx.shadowBlur=hover===i?26:12;
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fillStyle=hover===i?'#def37c':'rgba(14,42,32,.94)';ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=1.6;ctx.strokeStyle='#def37c';ctx.stroke();
        const ink=hover===i?'#0e2a20':'#def37c';
        if(badges[i].g==='flask')flask(ctx,p.x,p.y,r,ink);else{ctx.fillStyle=ink;ctx.font=`800 ${Math.round(r*.95)}px Archivo,Arial,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(badges[i].g,p.x,p.y+r*.04);}
        ctx.fillStyle='rgba(241,239,227,.9)';ctx.font='600 10px ui-monospace,Menlo,Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(badges[i].label.toUpperCase(),p.x,p.y+r+7);
        ctx.restore();hits.push({i,x:p.x,y:p.y,r:r+8});
      }else{
        ctx.beginPath();it.p.forEach((q,j)=>j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.fillStyle=it.color;ctx.fill();if(it.outline){ctx.strokeStyle=it.outline;ctx.lineWidth=.75;ctx.stroke();}
      }
    });
    marks.forEach(({p,n})=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(roll);ctx.font=`bold ${Math.round(s*.102)}px monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(37,57,40,.83)';ctx.fillText('0'+(n+1),0,0);ctx.restore();});
  }
  const stage=makeStage(panel,canvas,draw);if(!stage)return;
  const local=e=>{const b=panel.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
  const pick=pt=>{const h=hits.slice().reverse().find(q=>Math.hypot(q.x-pt.x,q.y-pt.y)<=q.r);return h?h.i:-1;};
  panel.addEventListener('pointermove',e=>{
    const pt=local(e);
    if(drag!==null){const d=(e.clientX-drag)*.0075;drag=e.clientX;spin+=d;vel=d;moved+=Math.abs(d);return;}
    if(e.pointerType==='touch'||reduced.matches)return;
    const b=panel.getBoundingClientRect();ax=2*pt.x/b.width-1;ay=2*pt.y/b.height-1;
    const hv=pick(pt);if(hv!==hover){hover=hv;if(hv>=0)tick();panel.classList.toggle('pick',hv>=0);}
  });
  panel.addEventListener('pointerenter',()=>{over=true;});
  panel.addEventListener('pointerleave',()=>{over=false;ax=ay=0;hover=-1;panel.classList.remove('pick');});
  panel.addEventListener('pointerdown',e=>{if(reduced.matches){const i=pick(local(e));if(i>=0)location.href=badges[i].href;return;}drag=e.clientX;moved=0;vel=0;panel.setPointerCapture?.(e.pointerId);panel.classList.add('grab');});
  const up=e=>{const was=drag!==null;drag=null;panel.classList.remove('grab');if(was&&moved<.04){const i=pick(local(e));if(i>=0){chime(true);location.href=badges[i].href;}}};
  panel.addEventListener('pointerup',up);panel.addEventListener('pointercancel',()=>{drag=null;panel.classList.remove('grab');});
})();

/* ---------- isometric staircase (scroll-linked on Home, step-linked on Approach) ---------- */
function stairs(panel,mode){
  const canvas=qs('canvas',panel);if(!canvas)return;
  let build=0,bi=0,px=0;const N=4,hi=i=>(i+1)*.78;
  let active=0;
  const motes=Array.from({length:16},(_,i)=>({x:(Math.sin(i*12.9)*.5+.5)*5-.8,y:(Math.cos(i*7.1)*.5+.5)*3-.5,z:(i%5)*.8,s:.4+(i%3)*.3}));
  panel.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const b=panel.getBoundingClientRect();px=2*(e.clientX-b.left)/b.width-1;});
  panel.addEventListener('pointerleave',()=>{px=0;});
  if(mode==='approach'){
    const steps=qsa('.astep');
    if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){steps.forEach(s=>s.classList.remove('on'));en.target.classList.add('on');active=+en.target.dataset.step;tick();}}),{rootMargin:'-42% 0px -42% 0px'});steps.forEach(s=>io.observe(s));}
    else steps.forEach(s=>s.classList.add('on'));
  }
  function draw(ctx,w,h,t){
    const still=reduced.matches;
    let target=1;
    if(mode==='home'){const r=panel.getBoundingClientRect(),vh=innerHeight;target=clamp((vh*.9-r.top)/(r.height+vh*.25));active=Math.min(N-1,Math.floor(target*N*1.02));}
    if(still){build=1;bi=active;}else{build+=(target-build)*.07;bi+=(active-bi)*.075;}
    const k=Math.min(w,h)*.112,yaw=-.2+(still?0:Math.sin(t*.0004)*.12)+px*.22;
    const cyw=Math.cos(yaw),syw=Math.sin(yaw),cx=w*.5,cy=h*.56+(still?0:Math.sin(t*.0009)*3);
    const P=(x,y,z)=>{const X=(x-2)*cyw-(y-1)*syw,Y=(x-2)*syw+(y-1)*cyw;return {x:cx+(X-Y)*k*.866,y:cy+(X+Y)*k*.5-(z-1.1)*k*.92,d:X+Y};};
    ctx.clearRect(0,0,w,h);
    // floor ring
    ctx.strokeStyle='rgba(222,243,124,.16)';ctx.lineWidth=1;for(const R of [3.1,3.9]){ctx.beginPath();for(let n=0;n<=64;n++){const a=n/64*TAU,p=P(2+Math.cos(a)*R*1.05,1+Math.sin(a)*R*1.05,0);n?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.stroke();}
    // motes
    motes.forEach((m,i)=>{const z=(m.z+(still?0:t*.0004*m.s))%4,p=P(m.x,m.y,z);ctx.fillStyle=`rgba(222,243,124,${.12+.35*(1-z/4)})`;ctx.beginPath();ctx.arc(p.x,p.y,1.2+m.s,0,TAU);ctx.fill();});
    const boxes=[];
    for(let i=0;i<N;i++){
      const r=ease(clamp(build*4.6-i*.85)),H=hi(i)*r;if(H<.01)continue;
      const x0=3-i,x1=4-i,y0=0,y1=2,on=i===active;
      const top=[P(x0,y0,H),P(x1,y0,H),P(x1,y1,H),P(x0,y1,H)],right=[P(x1,y0,H),P(x1,y1,H),P(x1,y1,0),P(x1,y0,0)],left=[P(x0,y1,H),P(x1,y1,H),P(x1,y1,0),P(x0,y1,0)];
      boxes.push({d:P((x0+x1)/2,1,H/2).d,top,right,left,on,i});
    }
    boxes.sort((a,b)=>a.d-b.d).forEach(b=>{
      const fill=(pts,c)=>{ctx.beginPath();pts.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='rgba(222,243,124,.22)';ctx.lineWidth=1;ctx.stroke();};
      fill(b.right,b.on?'#2f7258':'#1b4a38');fill(b.left,b.on?'#245f49':'#133a2c');
      if(b.on){ctx.save();ctx.shadowColor='rgba(222,243,124,.65)';ctx.shadowBlur=26;fill(b.top,'#def37c');ctx.restore();}else fill(b.top,'#3a7a60');
    });
    // ball
    if(build>.12){
      const f=clamp(bi,0,N-1),a=Math.floor(f),b2=Math.min(N-1,a+1),fr=f-a;
      const bx=3-(a+fr)+.5,bz=hi(a)*ease(clamp(build*4.6-a*.85))*(1-fr)+hi(b2)*ease(clamp(build*4.6-b2*.85))*fr;
      const hop=Math.abs(active-bi)>.03?Math.abs(Math.sin(bi*Math.PI))*.9:0,rr=.3;
      const sh=P(bx,1,bz),bp=P(bx,1,bz+rr+hop);
      ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(sh.x,sh.y,k*.34*(1-hop*.3),k*.14*(1-hop*.3),0,0,TAU);ctx.fill();
      const g=ctx.createRadialGradient(bp.x-k*.1,bp.y-k*.14,k*.02,bp.x,bp.y,k*.34);g.addColorStop(0,'#fbffd0');g.addColorStop(.5,'#def37c');g.addColorStop(1,'#8fb23a');
      ctx.save();ctx.shadowColor='rgba(222,243,124,.7)';ctx.shadowBlur=18;ctx.fillStyle=g;ctx.beginPath();ctx.arc(bp.x,bp.y,k*.34,0,TAU);ctx.fill();ctx.restore();
    }
  }
  makeStage(panel,canvas,draw);
}
const sh=qs('#stairs-home');if(sh)stairs(sh,'home');
const sa=qs('#stairs-approach');if(sa)stairs(sa,'approach');
