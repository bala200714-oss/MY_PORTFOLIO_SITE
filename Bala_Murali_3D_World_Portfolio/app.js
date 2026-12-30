(() => {
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.body.classList.add('is-loading');
  $('#year').textContent = new Date().getFullYear();

  // Loader: particles physically gather into the BALA MURALI wordmark.
  const loader = $('#preloader'), loaderCanvas = $('#loader-dust'), lctx = loaderCanvas?.getContext('2d');
  let loaderRAF=0, loaderDots=[], loaderStart=performance.now(), introDone=false;
  const setupLoader = () => {
    if (!loaderCanvas || !lctx) return;
    const dpr=Math.min(devicePixelRatio||1,1.6), w=innerWidth, h=innerHeight;
    loaderCanvas.width=Math.round(w*dpr); loaderCanvas.height=Math.round(h*dpr);
    loaderCanvas.style.width=w+'px'; loaderCanvas.style.height=h+'px'; lctx.setTransform(dpr,0,0,dpr,0,0);
    const off=document.createElement('canvas'); off.width=Math.min(1400,w*1.5); off.height=Math.min(600,h*1.1);
    const c=off.getContext('2d'); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle';
    const fs=Math.min(off.width*.17,off.height*.36); c.font=`900 ${fs}px Arial Black,Arial,sans-serif`;
    c.fillText('BALA',off.width/2,off.height*.39); c.fillText('MURALI',off.width/2,off.height*.72);
    const data=c.getImageData(0,0,off.width,off.height).data, targets=[];
    const step=innerWidth<650?5:4;
    for(let y=0;y<off.height;y+=step) for(let x=0;x<off.width;x+=step) if(data[(y*off.width+x)*4+3]>120) targets.push({x:(x/off.width-.5)*w*.78+w/2,y:(y/off.height-.5)*h*.74+h/2});
    const count=Math.min(targets.length,innerWidth<650?1250:2400);
    loaderDots=Array.from({length:count},(_,i)=>{const t=targets[Math.floor(i*targets.length/count)];return{x:Math.random()*w,y:Math.random()*h,tx:t.x,ty:t.y,vx:0,vy:0,size:Math.random()*1.45+.45,orange:Math.random()>.57,phase:Math.random()*6.28};});
  };
  const drawLoader = (now) => {
    if(introDone||!lctx||!loader?.isConnected)return;
    const w=innerWidth,h=innerHeight,t=(now-loaderStart)/1000, settle=Math.min(1,Math.max(0,(now-loaderStart-160)/1100));
    lctx.clearRect(0,0,w,h);
    for(let i=0;i<loaderDots.length;i++){
      const p=loaderDots[i], jitter=(1-settle)*42;
      const tx=p.tx+Math.sin(t*1.3+p.phase)*jitter, ty=p.ty+Math.cos(t*1.1+p.phase)*jitter;
      p.vx=(p.vx+(tx-p.x)*(.018+settle*.035))*.83; p.vy=(p.vy+(ty-p.y)*(.018+settle*.035))*.83;
      p.x+=p.vx;p.y+=p.vy;
      lctx.beginPath();lctx.fillStyle=p.orange?`rgba(241,103,43,${.45+settle*.5})`:`rgba(42,40,36,${.35+settle*.55})`;
      lctx.arc(p.x,p.y,p.size,0,Math.PI*2);lctx.fill();
      if(i%2===0){const q=loaderDots[(i+7)%loaderDots.length],d=Math.hypot(q.x-p.x,q.y-p.y);if(d<22){lctx.strokeStyle=`rgba(241,103,43,${(1-d/22)*.2})`;lctx.lineWidth=.55;lctx.beginPath();lctx.moveTo(p.x,p.y);lctx.lineTo(q.x,q.y);lctx.stroke();}}
    }
    loaderRAF=requestAnimationFrame(drawLoader);
  };
  setupLoader(); if(!reduceMotion) loaderRAF=requestAnimationFrame(drawLoader);
  const finishIntro=()=>{if(introDone)return;introDone=true;cancelAnimationFrame(loaderRAF);loader?.classList.add('is-done');document.body.classList.remove('is-loading');setTimeout(()=>loader?.remove(),950);};
  $('#skip-intro')?.addEventListener('click',finishIntro);
  const progress=$('#loader-progress');
  const tick=(now)=>{if(introDone)return;const v=Math.min(100,Math.round((now-loaderStart)/(reduceMotion?250:2300)*100));if(progress)progress.textContent=String(v).padStart(2,'0');if(v>=100)finishIntro();else requestAnimationFrame(tick);};
  requestAnimationFrame(tick); addEventListener('resize',()=>{if(!introDone){setupLoader();}}, {passive:true});

  // Hero portrait: high-density image sampling, connected point cloud and pointer repulsion.
  const portraitCanvas=$('#portrait-particles'), portraitImage=$('.hero-photo img'), pctx=portraitCanvas?.getContext('2d');
  let dots=[], portraitRAF=0, pointer={x:-9999,y:-9999,active:false};
  const outline=[[548,45],[575,29],[620,23],[665,29],[704,45],[739,78],[757,119],[764,162],[760,201],[746,238],[728,264],[739,282],[770,299],[814,317],[858,342],[900,373],[932,410],[954,456],[972,520],[991,620],[1005,719],[274,719],[286,650],[299,587],[314,530],[333,480],[354,438],[380,404],[411,377],[443,350],[475,330],[510,310],[531,290],[531,270],[518,247],[510,216],[506,174],[513,126],[526,82]].map(([x,y])=>[x*2,y*2]);
  const inside=(x,y)=>{let hit=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const a=outline[i],b=outline[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1]+1e-6)+a[0]))hit=!hit;}return hit;};
  const makePortrait=()=>{
    if(!portraitCanvas||!pctx||!portraitImage?.complete||!portraitImage.naturalWidth)return;
    const dpr=Math.min(devicePixelRatio||1,innerWidth<700?1.35:1.8);portraitCanvas.width=Math.round(innerWidth*dpr);portraitCanvas.height=Math.round(innerHeight*dpr);portraitCanvas.style.width=innerWidth+'px';portraitCanvas.style.height=innerHeight+'px';pctx.setTransform(dpr,0,0,dpr,0,0);
    const sample=document.createElement('canvas');sample.width=portraitImage.naturalWidth;sample.height=portraitImage.naturalHeight;const sctx=sample.getContext('2d',{willReadFrequently:true});sctx.drawImage(portraitImage,0,0);const px=sctx.getImageData(0,0,sample.width,sample.height).data;
    const rect=portraitImage.getBoundingClientRect(),scale=Math.max(rect.width/sample.width,rect.height/sample.height),rw=sample.width*scale,rh=sample.height*scale;
    const pos=getComputedStyle(portraitImage).objectPosition.split(' '),cropX=(rw-rect.width)*(parseFloat(pos[0])/100||.5),cropY=(rh-rect.height)*(parseFloat(pos[1])/100||.5);
    const step=innerWidth<700?8:6, out=[];
    for(let y=18;y<sample.height-2;y+=step)for(let x=2;x<sample.width-2;x+=step){if(!inside(x,y))continue;const i=(y*sample.width+x)*4;const tx=rect.left+x*scale-cropX,ty=rect.top+y*scale-cropY;if(tx<-20||tx>innerWidth+20||ty<-20||ty>innerHeight+20)continue;out.push({x:tx+(Math.random()-.5)*100,y:ty+(Math.random()-.5)*100,tx,ty,vx:0,vy:0,r:Math.random()*1.1+.55,a:.45+Math.random()*.45,color:Math.random()>.48?'241,103,43':'255,255,255',phase:Math.random()*6.28});}
    dots=out;
  };
  const drawPortrait=(now)=>{
    if(!pctx||!portraitCanvas?.isConnected)return;pctx.clearRect(0,0,innerWidth,innerHeight);
    const fade=Math.max(0,1-scrollY/(innerHeight*.92));if(fade<=.01){portraitRAF=0;return;}const t=now*.001,scatter=Math.min(1,scrollY/(innerHeight*.55));
    for(const p of dots){const tx=p.tx+Math.sin(t*.8+p.phase)*(2+scatter*26),ty=p.ty+Math.cos(t*.7+p.phase)*(2+scatter*24);let ax=(tx-p.x)*.045,ay=(ty-p.y)*.045;if(pointer.active){const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy)||1;if(d<105){const force=(105-d)/105;ax+=dx/d*force*1.9;ay+=dy/d*force*1.9;}}p.vx=(p.vx+ax)*.87;p.vy=(p.vy+ay)*.87;p.x+=p.vx;p.y+=p.vy;}
    const cell=30,buckets=new Map();dots.forEach((p,i)=>{const k=(Math.floor(p.x/cell))+':'+Math.floor(p.y/cell);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(i);});
    for(let i=0;i<dots.length;i+=2){const p=dots[i],gx=Math.floor(p.x/cell),gy=Math.floor(p.y/cell);let n=0;for(let ox=-1;ox<=1&&n<2;ox++)for(let oy=-1;oy<=1&&n<2;oy++)for(const j of buckets.get((gx+ox)+':'+(gy+oy))||[]){if(j<=i)continue;const q=dots[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<25){pctx.strokeStyle=`rgba(241,103,43,${(1-d/25)*.18*fade})`;pctx.lineWidth=.55;pctx.beginPath();pctx.moveTo(p.x,p.y);pctx.lineTo(q.x,q.y);pctx.stroke();n++;if(n>=2)break;}}}
    for(const p of dots){pctx.beginPath();pctx.fillStyle=`rgba(${p.color},${p.a*fade})`;pctx.arc(p.x,p.y,p.r,0,Math.PI*2);pctx.fill();}
    if(!reduceMotion)portraitRAF=requestAnimationFrame(drawPortrait);else portraitRAF=0;
  };
  const startPortrait=()=>{makePortrait();if(!reduceMotion){cancelAnimationFrame(portraitRAF);portraitRAF=requestAnimationFrame(drawPortrait);}};
  portraitImage?.addEventListener('load',startPortrait,{once:true});if(portraitImage?.complete)startPortrait();
  addEventListener('resize',()=>{makePortrait();},{passive:true});
  addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY,active:true};const hero=$('.hero-photo');if(hero&&scrollY<innerHeight){const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);hero.style.setProperty('--px',`${x*14}px`);hero.style.setProperty('--py',`${y*12}px`);}}, {passive:true});
  addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer.active=false;});

  // Reveal motion, scroll progress and cloud transitions.
  const observer=new IntersectionObserver((entries,obs)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');obs.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -30px 0px'});
  $$('.reveal').forEach((el,i)=>{if(i%3===1)el.classList.add('reveal-3d');observer.observe(el);});
  const cloud=$('.cloud-wipe');let cloudBusy=false;const cloudObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting&&!e.target.dataset.cloudSeen){e.target.dataset.cloudSeen='1';if(cloud&&!cloudBusy){cloudBusy=true;cloud.classList.remove('is-opening');void cloud.offsetWidth;cloud.classList.add('is-opening');setTimeout(()=>{cloud.classList.remove('is-opening');cloudBusy=false;},1250);}}}),{threshold:.48});
  $$('.content-section').forEach(s=>cloudObserver.observe(s));
  let queued=false;const bar=$('#scroll-progress-bar'),timelineFill=$('#timeline-fill');const scrollUpdate=()=>{const max=document.documentElement.scrollHeight-innerHeight,ratio=max>0?scrollY/max:0;if(bar)bar.style.width=(ratio*100)+'%';const tl=$('.timeline');if(tl&&timelineFill){const r=tl.getBoundingClientRect(),v=Math.max(0,Math.min(r.height,innerHeight*.78-r.top));timelineFill.style.height=(v/r.height*100)+'%';}document.documentElement.style.setProperty('--scroll-ratio',ratio.toFixed(4));if(scrollY<innerHeight*.95&&dots.length&&!portraitRAF&&!reduceMotion)portraitRAF=requestAnimationFrame(drawPortrait);queued=false;};
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrollUpdate);}}, {passive:true});scrollUpdate();

  // Menu, panels, rope tags and 3D door events.
  const menuToggle=$('#menu-toggle'),menu=$('#mobile-menu');const closeMenu=()=>{menuToggle?.setAttribute('aria-expanded','false');menuToggle?.setAttribute('aria-label','Open navigation');menu?.classList.remove('is-open');menu?.setAttribute('aria-hidden','true');document.body.classList.remove('menu-open');};
  menuToggle?.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu?.classList.toggle('is-open',open);menu?.setAttribute('aria-hidden',String(!open));document.body.classList.toggle('menu-open',open);});
  $$('#mobile-menu a').forEach(a=>a.addEventListener('click',closeMenu));
  const closePanel=p=>{if(!p)return;p.classList.remove('is-open');p.setAttribute('aria-hidden','true');};
  const openPanel=p=>{if(!p)return;$$('.info-panel.is-open').forEach(closePanel);p.classList.add('is-open');p.setAttribute('aria-hidden','false');};
  $$('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel($('#'+b.dataset.panel))));
  $$('.info-panel').forEach(p=>$('.panel-close',p)?.addEventListener('click',()=>closePanel(p)));
  document.addEventListener('pointerdown',e=>{if(e.target.closest('.info-panel')||e.target.closest('[data-panel]'))return;$$('.info-panel.is-open').forEach(closePanel);});
  document.addEventListener('portfolio:open-panel',e=>openPanel($('#'+e.detail)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();$$('.info-panel.is-open').forEach(closePanel);}});

  $$('.hanging-item').forEach(item=>{const tag=$('.hanging-tag',item);if(!tag)return;let lastX=0,lastY=0,angle=0,velocity=0,dragging=false,moved=false,raf=0;tag.addEventListener('pointerdown',e=>{lastX=e.clientX;lastY=e.clientY;dragging=true;moved=false;item.classList.add('is-dragging');cancelAnimationFrame(raf);tag.setPointerCapture(e.pointerId);});tag.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;angle=Math.max(-30,Math.min(30,angle+dx*.18));tag.style.transform=`translateY(${Math.max(-12,Math.min(32,dy*.14))}px) rotate(${angle}deg)`;lastX=e.clientX;lastY=e.clientY;});const release=()=>{if(!dragging)return;dragging=false;velocity=angle*.17;const spring=()=>{velocity+=-angle*.046;velocity*=.88;angle+=velocity;tag.style.transform=`rotate(${angle}deg)`;if(Math.abs(angle)>.15||Math.abs(velocity)>.15)raf=requestAnimationFrame(spring);else{tag.style.transform='';item.classList.remove('is-dragging');}};raf=requestAnimationFrame(spring);};tag.addEventListener('pointerup',release);tag.addEventListener('pointercancel',release);tag.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;}},true);});
  if(finePointer&&!reduceMotion){document.body.classList.add('has-pointer');const aura=$('.cursor-aura');addEventListener('pointermove',e=>{if(aura){aura.style.left=e.clientX+'px';aura.style.top=e.clientY+'px';}}, {passive:true});$$('[data-tilt]').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(1200px) rotateX(${-y*3.5}deg) rotateY(${x*4.5}deg) translateY(-4px)`;});card.addEventListener('pointerleave',()=>card.style.transform='');});}
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=$(a.getAttribute('href'));if(!target)return;e.preventDefault();closeMenu();target.scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'start'});}));
})();
