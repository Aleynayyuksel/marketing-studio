(() => {
  const body=document.body;
  const views={
    overview:document.querySelector('#overview-view'),
    journey:document.querySelector('#journey-view'),
    projects:document.querySelector('#projects-view'),
    faq:document.querySelector('#faq-view'),
    contact:document.querySelector('#contact-view'),
    data:document.querySelector('#data-view')
  };
  const navItems=[...document.querySelectorAll('[data-view]')];
  const setView=(name,updateHistory=false)=>{
    name=views[name]?name:'overview';
    const target=views[name]||views.overview;
    body.classList.toggle('journey-view-active',name==='journey');
    Object.entries(views).forEach(([key,element])=>{
      const active=element===target;
      element.hidden=!active;
      element.classList.toggle('active',active);
    });
    navItems.forEach(item=>{
      const active=item.dataset.view===name;
      item.classList.toggle('active',active);
      if(active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');
    });
    const sheet=document.querySelector('#mobile-menu-sheet');
    if(sheet)sheet.hidden=true;
    if(updateHistory){
      const url=new URL(location.href);
      if(name==='overview')url.searchParams.delete('view');else url.searchParams.set('view',name);
      history.pushState({view:name},'',url);
    }
    window.scrollTo({top:0,behavior:'smooth'});
  };
  navItems.forEach(item=>item.addEventListener('click',()=>setView(item.dataset.view,true)));
  document.querySelectorAll('[data-open-view]').forEach(button=>button.addEventListener('click',()=>setView(button.dataset.openView,true)));
  window.addEventListener('popstate',()=>setView(new URLSearchParams(location.search).get('view')||'overview'));
  document.querySelector('#dock-collapse')?.addEventListener('click',()=>{
    const collapsed=body.classList.toggle('dock-collapsed');
    document.querySelector('#dock-collapse').setAttribute('aria-label',collapsed?'Menüyü genişlet':'Menüyü daralt');
  });
  document.querySelector('#mobile-menu-toggle')?.addEventListener('click',()=>{
    const sheet=document.querySelector('#mobile-menu-sheet');
    sheet.hidden=!sheet.hidden;
  });

  let brand=null;
  try{brand=JSON.parse(sessionStorage.getItem('marketingStudioBrand')||'null')}catch{}
  if(brand){
    const name=(brand.brandName||'').trim();
    const sector=(brand.sector||'').trim();
    const status=(brand.brandStatus||'').trim();
    if(name){
      const universeBrand=document.querySelector('#journey-universe-brand');
      if(universeBrand)universeBrand.textContent=name;
      document.querySelector('#topbar-brand-name').textContent=name;
      const introMark=document.querySelector('.intro-mark');if(introMark)introMark.hidden=false;
      const brandInitial=document.querySelector('#brand-initial');if(brandInitial)brandInitial.textContent=[...name][0].toLocaleUpperCase('tr-TR');
      const brandDescription=document.querySelector('#brand-description');if(brandDescription)brandDescription.textContent=[sector,status].filter(Boolean).join(' · ')||'Marka çalışma alanınız.';
      const brandContext=document.querySelector('#brand-context');if(brandContext)brandContext.textContent=name.toLocaleUpperCase('tr-TR');
      const nextStepCopy=document.querySelector('#next-step-copy');if(nextStepCopy)nextStepCopy.textContent='Marka bilgilerinizi inceleyin ve ilk hizmete geçin.';
    }
  }
  const params=new URLSearchParams(location.search);
  const quickWorkspaceRoutes={
    '02|Kampanya Stüdyosu':['performance-marketing.html','campaign'],
    '02|Bütçe Planlayıcı':['performance-marketing.html','budget'],
    '03|İçerik Stüdyosu':['social-media-management.html','content'],
    '03|İçerik Takvimi':['social-media-management.html','calendar'],
    '05|Tasarım Stüdyosu':['creative-content.html','design'],
    '01|Rakip Analizi':['service-01-brand-strategy.html','competitor-card'],
    '03|Araştırma Merkezi':['social-media-management.html','research'],
    '04|SEO':['seo-sem-geo.html','seo'],
    '04|SEM':['seo-sem-geo.html','sem'],
    '06|Komut Stüdyosu':['ai-marketing.html','prompts'],
    '08|E-posta Stüdyosu':['crm-email-marketing.html','email'],
    '07|Performans Analizi':['data-analytics.html','performance'],
    '08|Müşteri Stratejisi':['crm-email-marketing.html','strategy'],
    '09|A/B Test Stüdyosu':['growth-marketing.html','growth'],
    '10|Web Tasarım Stüdyosu':['web-experience.html','web'],
    '01|Marka DNA':['service-01-brand-strategy.html','dna-card']
  };
  document.querySelectorAll('#overview-view .overview-workspace-card[data-target-service]').forEach(card=>{
    const route=quickWorkspaceRoutes[`${card.dataset.targetService}|${card.dataset.targetSubworkspace}`];
    if(!route)return;
    const url=new URL(route[0],location.href);url.searchParams.set('workspace',route[1]);
    const link=document.createElement('a');link.className=card.className;link.href=url.pathname.split('/').pop()+url.search;link.dataset.targetService=card.dataset.targetService;link.dataset.targetSubworkspace=card.dataset.targetSubworkspace;link.dataset.targetWorkspace=route[1];link.innerHTML=card.innerHTML;card.replaceWith(link);
  });
  if(params.get('view')==='journey')setView('journey');
  if(params.get('view')==='projects')setView('projects');
  if(params.get('view')==='faq')setView('faq');
  if(params.get('view')==='contact')setView('contact');
  if(params.get('saved')==='1'||params.get('performance-saved')==='1'||params.get('social-saved')==='1'||params.get('search-saved')==='1'||params.get('creative-saved')==='1'||params.get('ai-saved')==='1'||params.get('analytics-saved')==='1'||params.get('crm-saved')==='1'||params.get('growth-saved')==='1'||params.get('web-saved')==='1'){setView('journey');const note=document.querySelector('#journey-save-note');if(note){if(params.get('performance-saved')==='1')note.textContent='Performans Pazarlaması taslağı bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('social-saved')==='1')note.textContent='Sosyal Medya Yönetimi taslağı bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('search-saved')==='1')note.textContent='SEO, SEM & GEO taslakları bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('creative-saved')==='1')note.textContent='Kreatif & İçerik taslakları bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('ai-saved')==='1')note.textContent='Yapay Zekâ Pazarlaması çalışma notları bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('analytics-saved')==='1')note.textContent='Analitik kayıtları bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('crm-saved')==='1')note.textContent='E-posta ve müşteri grubu taslakları bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('growth-saved')==='1')note.textContent='Büyüme Pazarlaması test notları ve planı bu cihazın tarayıcı depolamasında kaydedildi.';if(params.get('web-saved')==='1')note.textContent='Web & Dijital Deneyim taslağı bu cihazın tarayıcı depolamasında kaydedildi. Marka yolculuğu tamamlanma ekranı henüz hazır değil.';note.hidden=false;}}
})();
