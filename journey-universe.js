(() => {
  const root=document.querySelector('#journey-view');
  const scene=root?.querySelector('.journey-universe-v012');
  const panel=root?.querySelector('.journey-service-panel');
  if(!scene||!panel)return;

  const services=[
    {name:'Marka Stratejisi',url:'service-01-brand-strategy.html',description:'Markanızın kimliğini, hedef kitlesini, rakiplerini ve pazardaki konumunu belirleyin.',outcome:'Markanıza özel strateji ve 90 günlük yol haritası.'},
    {name:'Performans Pazarlaması',url:'performance-marketing.html',description:'Reklam kampanyalarınızı planlayın, bütçenizi dağıtın ve performans göstergelerinizi değerlendirin.',outcome:'Kampanya taslakları ve bütçe planı.'},
    {name:'Sosyal Medya Yönetimi',url:'social-media-management.html',description:'İçeriklerinizi oluşturun, trendleri keşfedin ve topluluğunuzla bağ kurun.',outcome:'İçerik taslakları ve yayın takvimi.'},
    {name:'SEO, SEM & GEO',url:'seo-sem-geo.html',description:'Markanızın arama motorlarında ve yapay zekâ platformlarında görünürlüğünü planlayın.',outcome:'Anahtar kelime planı ve arama reklamı taslakları.'},
    {name:'Kreatif & İçerik',url:'creative-content.html',description:'Markanızın yaratıcı dünyasını tasarlayın ve fikirlerinizi görsel çalışmalara dönüştürün.',outcome:'Reklam tasarımları ve yaratıcı içerikler.'},
    {name:'Yapay Zekâ Pazarlaması',url:'ai-marketing.html',description:'Markanıza uygun yapay zekâ komutları hazırlayın ve pazarlama araçlarını keşfedin.',outcome:'Kişiselleştirilmiş komut taslakları.'},
    {name:'Veri & Pazarlama Analitiği',url:'data-analytics.html',description:'Mevcut pazarlama verilerinizi değerlendirin ve kanal performansınızı karşılaştırın.',outcome:'Veriye dayalı performans değerlendirmesi.'},
    {name:'CRM & E-posta Pazarlaması',url:'crm-email-marketing.html',description:'Müşteri ilişkilerinizi planlayın ve markanıza özel e-posta taslakları oluşturun.',outcome:'E-posta tasarımları ve müşteri stratejisi.'},
    {name:'Büyüme Pazarlaması',url:'growth-marketing.html',description:'Büyüme fırsatlarını değerlendirin ve farklı kampanya fikirlerini karşılaştırın.',outcome:'A/B testi taslakları ve büyüme planı.'},
    {name:'Web & Dijital Deneyim',url:'web-experience.html',description:'Markanızın dijital vitrinini tasarlayın ve farklı ekranlarda önizleyin.',outcome:'Markanıza özel web sitesi taslağı.'}
  ];
  const planets=[...scene.querySelectorAll('.journey-planet')];
  const title=panel.querySelector('#journey-service-title');
  const description=panel.querySelector('.journey-service-description');
  const outcome=panel.querySelector('.journey-service-outcome p');
  const indexLabel=panel.querySelector('.journey-panel-index');
  const numberLabel=panel.querySelector('.journey-selected-number');
  const navCurrent=panel.querySelector('.journey-planet-nav-current');
  const symbol=panel.querySelector('.journey-panel-symbol');
  const openLink=panel.querySelector('.journey-open-workspace');
  const status=panel.querySelector('.journey-service-status');
  const previous=panel.querySelector('.journey-planet-prev');
  const next=panel.querySelector('.journey-planet-next');
  const selectionKey='marketingStudioJourneySelectedPlanet';
  const seenKey='marketingStudioJourneyAnimationSeen';
  const cinematicKey='marketingStudioJourneyCinematicPlayed';
  const brandWorld=scene.querySelector('.journey-brand-world');
  let energySvg=scene.querySelector('.journey-energy-network');
  if(!energySvg){energySvg=document.createElementNS('http://www.w3.org/2000/svg','svg');energySvg.classList.add('journey-energy-network');energySvg.setAttribute('aria-hidden','true');const firstPlanet=planets[0];scene.insertBefore(energySvg,firstPlanet)}
  let selected=0;
  try{const stored=Number(sessionStorage.getItem(selectionKey));if(Number.isInteger(stored)&&stored>=1&&stored<=10)selected=stored-1}catch{}

  const completionFor=index=>root.querySelector(`#roadmap-list .roadmap-step[data-step="${index+1}"]`)?.classList.contains('is-complete')||false;
  const updateEnergy=()=>{
    const bounds=scene.getBoundingClientRect(),center=brandWorld.getBoundingClientRect(),cx=center.left-bounds.left+center.width/2,cy=center.top-bounds.top+center.height/2;
    energySvg.setAttribute('viewBox',`0 0 ${bounds.width} ${bounds.height}`);energySvg.setAttribute('width',String(bounds.width));energySvg.setAttribute('height',String(bounds.height));energySvg.replaceChildren();
    planets.forEach((planet,index)=>{if(!completionFor(index))return;const rect=planet.getBoundingClientRect(),px=rect.left-bounds.left+rect.width/2,py=rect.top-bounds.top+rect.height/2,dx=cx-px,dy=cy-py,len=Math.hypot(dx,dy)||1,edge=Math.max(28,center.width*.43),startX=px+dx/len*31,startY=py+dy/len*31,endX=cx-dx/len*edge,endY=cy-dy/len*edge,curveX=(startX+endX)/2-dy/len*14,curveY=(startY+endY)/2+dx/len*14,d=`M ${startX} ${startY} Q ${curveX} ${curveY} ${endX} ${endY}`;const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('pathLength','1');path.setAttribute('class','journey-energy-path');path.dataset.energyFor=String(index+1);energySvg.append(path)});
    const count=planets.filter((_,index)=>completionFor(index)).length;brandWorld.dataset.progress=String(count);brandWorld.classList.remove('journey-progress-0','journey-progress-1-3','journey-progress-4-6','journey-progress-7-9','journey-progress-10');brandWorld.classList.add(count===0?'journey-progress-0':count<=3?'journey-progress-1-3':count<=6?'journey-progress-4-6':count<=9?'journey-progress-7-9':'journey-progress-10');
  };
  const render=()=>{
    const service=services[selected];
    planets.forEach((planet,index)=>{
      const active=index===selected;
      const done=completionFor(index);
      planet.setAttribute('role','button');
      planet.setAttribute('tabindex','0');
      planet.setAttribute('aria-pressed',String(active));
      planet.setAttribute('aria-label',`${String(index+1).padStart(2,'0')} — ${services[index].name}${done?' — tamamlandı':''}`);
      planet.classList.toggle('is-selected',active);
      planet.classList.toggle('is-complete',done);
      let check=planet.querySelector('.journey-completion-check');
      if(done&&!check){check=document.createElement('i');check.className='journey-completion-check';check.setAttribute('aria-hidden','true');check.textContent='✓';planet.querySelector('.journey-planet-surface').append(check)}
      if(check)check.hidden=!done;
    });
    title.textContent=service.name;
    description.textContent=service.description;
    outcome.textContent=service.outcome;
    const number=String(selected+1).padStart(2,'0');
    indexLabel.textContent=`UZMANLIK ${number}`;
    numberLabel.firstChild.textContent=`${number} / 10`;
    navCurrent.firstChild.textContent=number+' ';
    symbol.replaceChildren(planets[selected].querySelector('svg').cloneNode(true));
    openLink.href=service.url;
    const done=completionFor(selected);
    status.classList.toggle('is-complete',done);
    status.querySelector('span').textContent=done?'Bu hizmet tamamlandı.':'Bu hizmet henüz tamamlanmadı.';
    previous.disabled=selected===0;
    next.disabled=selected===services.length-1;
    panel.setAttribute('aria-label',`${number} / 10 — ${service.name}`);
    updateEnergy();
  };
  const select=index=>{
    if(index<0||index>=services.length||index===selected)return;
    selected=index;
    try{sessionStorage.setItem(selectionKey,String(selected+1))}catch{}
    panel.classList.add('is-changing');
    render();
    window.setTimeout(()=>panel.classList.remove('is-changing'),260);
  };
  planets.forEach((planet,index)=>{
    planet.addEventListener('click',()=>select(index));
    planet.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();select(index)}
    });
  });
  previous.addEventListener('click',()=>select(selected-1));
  next.addEventListener('click',()=>select(selected+1));
  render();
  const currentCompleted=planets.map((_,index)=>index+1).filter(step=>completionFor(step-1));
  let previouslySeen=null;try{const value=sessionStorage.getItem(seenKey);if(value!==null)previouslySeen=JSON.parse(value)}catch{}
  if(!Array.isArray(previouslySeen))previouslySeen=null;
  const newlyCompleted=previouslySeen===null?[]:currentCompleted.filter(step=>!previouslySeen.includes(step));
  try{sessionStorage.setItem(seenKey,JSON.stringify(currentCompleted))}catch{}
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cinematicPlayed=false;try{cinematicPlayed=sessionStorage.getItem(cinematicKey)==='1'}catch{}
  const animateEnergy=(step,delay=0)=>window.setTimeout(()=>{const path=energySvg.querySelector(`[data-energy-for="${step}"]`);path?.classList.add('is-animating');planets[step-1].classList.add('is-completion-arrival');if(path){const particle=document.createElementNS('http://www.w3.org/2000/svg','circle');particle.setAttribute('r','2.6');particle.setAttribute('class','journey-energy-particle');const motion=document.createElementNS('http://www.w3.org/2000/svg','animateMotion');motion.setAttribute('dur','1.15s');motion.setAttribute('fill','freeze');motion.setAttribute('path',path.getAttribute('d'));particle.append(motion);energySvg.append(particle)}},delay);
  const justCompletedJourney=previouslySeen!==null&&previouslySeen.length<10&&currentCompleted.length===10;
  if(justCompletedJourney&&!reduceMotion&&!cinematicPlayed){
    try{sessionStorage.setItem(cinematicKey,'1')}catch{}
    scene.classList.add('journey-cinematic-active');planets.forEach((planet,index)=>{if(completionFor(index))planet.classList.add('journey-cinematic-pending')});
    currentCompleted.forEach((step,index)=>window.setTimeout(()=>{planets[step-1].classList.remove('journey-cinematic-pending');planets[step-1].classList.add('journey-cinematic-revealed');energySvg.querySelector(`[data-energy-for="${step}"]`)?.classList.add('is-cinematic-lit');animateEnergy(step,0)},index*220));
    window.setTimeout(()=>brandWorld.classList.add('journey-cinematic-core-lit'),2650);
    window.setTimeout(()=>{scene.classList.remove('journey-cinematic-active');brandWorld.classList.remove('journey-cinematic-core-lit');energySvg.querySelectorAll('.journey-energy-particle').forEach(particle=>particle.remove());planets.forEach(planet=>planet.classList.remove('journey-cinematic-pending','journey-cinematic-revealed','is-completion-arrival'))},4000);
  }else if(newlyCompleted.length&&currentCompleted.length<10&&!reduceMotion){newlyCompleted.forEach(step=>animateEnergy(step));brandWorld.classList.add('is-energy-pulse');window.setTimeout(()=>{energySvg.querySelectorAll('.is-animating').forEach(path=>path.classList.remove('is-animating'));energySvg.querySelectorAll('.journey-energy-particle').forEach(particle=>particle.remove());planets.forEach(planet=>planet.classList.remove('is-completion-arrival'));brandWorld.classList.remove('is-energy-pulse')},1450)}
  window.addEventListener('resize',updateEnergy,{passive:true});
})();
