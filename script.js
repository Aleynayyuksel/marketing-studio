(()=>{'use strict';
const pages=['service-01-brand-strategy.html','performance-marketing.html','social-media-management.html','seo-sem-geo.html','creative-content.html','ai-marketing.html','data-analytics.html','crm-email-marketing.html','growth-marketing.html','web-experience.html'];
const stage=pages.indexOf(location.pathname.split('/').pop());
if(stage<0)return;
document.addEventListener('click',event=>{
  const button=event.target.closest('#save-and-continue,#complete-journey');
  if(!button)return;
  let record={completed:[]};try{record=JSON.parse(sessionStorage.getItem('marketingStudioJourneyProgress')||'{"completed":[]}')||record}catch{}
  const completed=new Set((record.completed||[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=10));
  if(button.id==='save-and-continue'){
    window.marketingStudioClearCurrentSkip?.();
    if(window.marketingStudioIsFinalSubstep?.()&&!window.marketingStudioHasSkippedSteps?.(stage+1)){
      completed.add(stage+1);sessionStorage.setItem('marketingStudioJourneyProgress',JSON.stringify({completed:[...completed].sort((a,b)=>a-b),updatedAt:new Date().toISOString()}));
    }
    return;
  }
  if(button.id==='complete-journey'&&stage===9){
    const missing=Array.from({length:9},(_,i)=>i+1).filter(n=>!completed.has(n));
    if(missing.length){event.preventDefault();event.stopImmediatePropagation();const status=document.querySelector('#web-status');if(status)status.textContent=`Marka yolculuğunu tamamlamak için önce kaydedilmemiş hizmetleri tamamlayın: ${missing.map(n=>String(n).padStart(2,'0')).join(', ')}.`;return}
    event.preventDefault();event.stopImmediatePropagation();window.marketingStudioClearStageSkips?.(10);completed.add(10);sessionStorage.setItem('marketingStudioJourneyProgress',JSON.stringify({completed:[...completed].sort((a,b)=>a-b),updatedAt:new Date().toISOString()}));location.href='journey-complete.html';
  }
},true);
})();

const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.main-nav');
if(toggle&&nav){
  toggle.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
  });
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Menüyü aç');
  }));
}

const orbCanvas=document.querySelector('.orb-motion');
if(orbCanvas){
  const orbContext=orbCanvas.getContext('2d');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const orbPoints=Array.from({length:520},(_,index)=>{
    const y=1-(index/(519))*2;
    const radius=Math.sqrt(Math.max(0,1-y*y));
    const angle=Math.PI*(3-Math.sqrt(5))*index;
    return {latitude:Math.asin(y),longitude:angle,seed:index*12.9898%1};
  });
  let canvasWidth=0,canvasHeight=0,pixelRatio=1,orbFrame=0;
  const resizeOrb=()=>{
    const rect=orbCanvas.getBoundingClientRect();
    pixelRatio=Math.min(window.devicePixelRatio||1,2);
    canvasWidth=rect.width;canvasHeight=rect.height;
    orbCanvas.width=Math.round(canvasWidth*pixelRatio);
    orbCanvas.height=Math.round(canvasHeight*pixelRatio);
    orbContext.setTransform(pixelRatio,0,0,pixelRatio,0,0);
  };
  const drawOrb=(timestamp=0)=>{
    orbContext.clearRect(0,0,canvasWidth,canvasHeight);
    const mobile=window.matchMedia('(max-width: 760px)').matches;
    const centerX=canvasWidth*(mobile?.69:.695);
    const centerY=canvasHeight*.5;
    const radiusX=canvasWidth*(mobile?.37:.247);
    const radiusY=canvasHeight*(mobile?.43:.415);
    const turn=reduceMotion?0:timestamp*.000035;
    for(const point of orbPoints){
      const lon=point.longitude+turn;
      const wave=Math.sin(point.latitude*6+lon*3+timestamp*.00022)*.018;
      const shell=1+wave;
      const cosLat=Math.cos(point.latitude);
      const x=cosLat*Math.sin(lon)*shell;
      const y=(Math.sin(point.latitude)+Math.sin(lon*2+timestamp*.00018)*.012)*shell;
      const z=cosLat*Math.cos(lon);
      const perspective=1+z*.055;
      const px=centerX+x*radiusX*perspective;
      const py=centerY+y*radiusY*perspective;
      const facing=(z+1)*.5;
      const alpha=(.055+facing*.23)*(point.seed>.94?1.45:1);
      const size=.45+facing*.72+(point.seed>.94?.45:0);
      const lime=point.seed>.982;
      orbContext.beginPath();
      orbContext.fillStyle=lime?`rgba(204,246,99,${alpha*.52})`:`rgba(139,92,246,${alpha})`;
      orbContext.arc(px,py,size,0,Math.PI*2);
      orbContext.fill();
    }
    if(!reduceMotion)orbFrame=requestAnimationFrame(drawOrb);
  };
  const observer=new ResizeObserver(resizeOrb);
  observer.observe(orbCanvas);
  resizeOrb();
  orbFrame=requestAnimationFrame(drawOrb);
}
