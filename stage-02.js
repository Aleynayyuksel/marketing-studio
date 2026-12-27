(() => {
  const themeKey='marketingStudioTheme';
  const toggles=[...document.querySelectorAll('.theme-toggle')];
  const setTheme=(dark,save=false)=>{
    document.body.classList.toggle('creative-playground',dark);
    toggles.forEach(button=>{
      button.setAttribute('aria-label',dark?'Açık temaya geç':'Koyu temaya geç');
      button.setAttribute('aria-pressed',String(dark));
    });
    if(save){try{localStorage.setItem(themeKey,dark?'dark':'light')}catch{}}
  };
  let savedTheme=null;
  try{savedTheme=localStorage.getItem(themeKey)}catch{}
  setTheme(savedTheme===null?document.body.classList.contains('creative-playground'):savedTheme==='dark');
  toggles.forEach(button=>button.addEventListener('click',()=>setTheme(!document.body.classList.contains('creative-playground'),true)));

  const accountForm=document.querySelector('#account-form');
  if(accountForm){
    const params=new URLSearchParams(location.search);
    const nameField=document.querySelector('#name-field');
    const nameInput=document.querySelector('#account-name');
    const title=document.querySelector('#auth-title');
    const lede=document.querySelector('#auth-lede');
    const submit=document.querySelector('#account-submit');
    const switchCopy=document.querySelector('#account-switch-copy');
    const switchButton=document.querySelector('#account-switch');
    const status=document.querySelector('#account-status');
    let loginMode=params.get('mode')==='login';
    const showMode=()=>{
      nameField.hidden=loginMode;
      nameInput.required=!loginMode;
      document.querySelector('#account-password').autocomplete=loginMode?'current-password':'new-password';
      title.textContent=loginMode?'Tekrar hoş geldiniz.':'Markanız için bir alan açın.';
      lede.textContent=loginMode?'Hesabınıza devam etmek için bilgilerinizi girin.':'Kısa bir başlangıçla marka yolculuğunuza başlayın.';
      submit.textContent=loginMode?'Giriş Yap':'Hesap Oluştur';
      switchCopy.textContent=loginMode?'Hesabınız yok mu?':'Zaten hesabınız var mı?';
      switchButton.textContent=loginMode?'Hesap Oluştur':'Giriş Yap';
      status.textContent='';
    };
    switchButton.addEventListener('click',()=>{loginMode=!loginMode;showMode()});
    accountForm.addEventListener('submit',event=>{
      event.preventDefault();
      if(!accountForm.reportValidity())return;
      if(loginMode){status.textContent='Bu prototipte gerçek giriş kullanılmıyor.';return}
      location.href='brand-journey.html';
    });
    showMode();
  }

  const journeyForm=document.querySelector('#journey-form');
  if(journeyForm){
    const steps=[...journeyForm.querySelectorAll('.journey-step')];
    const progress=[...document.querySelectorAll('.progress-track span')];
    const count=document.querySelector('#step-count');
    const back=document.querySelector('#step-back');
    const next=document.querySelector('#step-next');
    const finish=document.querySelector('#step-finish');
    const status=document.querySelector('#journey-status');
    const summary=document.querySelector('#brand-summary');
    const unknown=document.querySelector('#audience-unknown');
    const audienceFields=[document.querySelector('#target-market'),document.querySelector('#target-audience')];
    let current=0;
    const chosen=name=>journeyForm.querySelector(`[name="${name}"]:checked`)?.value||'';
    const value=id=>document.querySelector(`#${id}`).value.trim();
    const renderSummary=()=>{
      const audienceUnknown=unknown.checked;
      const goals=[...journeyForm.querySelectorAll('[name="goals"]:checked')].map(input=>input.value).join(', ')||'Henüz seçilmedi';
      const rows=[
        ['Marka adı',value('brand-name'),0],['Sektör',value('brand-sector')||'—',0],['Marka durumu',chosen('brandStatus')||'—',0],
        ['Marka hikâyesi',value('brand-story')||'—',1],['Web sitesi',value('brand-website')||'Belirtilmedi',1],
        ['Hedef pazar',audienceUnknown?'Henüz bilmiyorum':value('target-market')||'—',2],['Hedef müşteri',audienceUnknown?'Henüz bilmiyorum':value('target-audience')||'—',2],
        ['Pazarlama hedefleri',goals,3],['Bütçe',chosen('budget')||'—',4]
      ];
      summary.replaceChildren();
      rows.forEach(([label,text,step])=>{
        const row=document.createElement('div');row.className='summary-row';
        const term=document.createElement('dt');term.textContent=label;
        const detail=document.createElement('dd');detail.textContent=text;
        const edit=document.createElement('button');edit.type='button';edit.className='summary-edit';edit.dataset.editStep=String(step);edit.textContent='Düzenle';edit.setAttribute('aria-label',`${label} bilgisini düzenle`);
        row.append(term,detail,edit);summary.append(row);
      });
    };
    const showStep=index=>{
      current=Math.max(0,Math.min(index,steps.length-1));
      steps.forEach((step,i)=>step.classList.toggle('active',i===current));
      progress.forEach((item,i)=>{item.classList.toggle('active',i===current);item.classList.toggle('done',i<current)});
      count.textContent=`ADIM ${String(current+1).padStart(2,'0')} / 06`;
      next.hidden=current===steps.length-1;
      finish.hidden=current!==steps.length-1;
      back.disabled=false;
      back.textContent=current===0?'← Hesap bilgilerine dön':'← Geri';
      if(current===steps.length-1)renderSummary();
      status.textContent='';
    };
    const validateCurrent=()=>{
      const required=[...steps[current].querySelectorAll('[required]')];
      for(const field of required){
        if(!field.checkValidity()){
          field.reportValidity();
          status.textContent='Devam etmek için gerekli alanları tamamlayın.';
          return false;
        }
      }
      const website=document.querySelector('#brand-website');
      if(current===1&&website.value&&!website.checkValidity()){
        website.reportValidity();status.textContent='Web sitesi adresini kontrol edin.';return false;
      }
      return true;
    };
    const updateUnknownFields=()=>audienceFields.forEach(field=>{field.disabled=unknown.checked;field.required=!unknown.checked});
    unknown.addEventListener('change',updateUnknownFields);
    updateUnknownFields();
    next.addEventListener('click',()=>{if(validateCurrent())showStep(current+1)});
    back.addEventListener('click',()=>{if(current===0){location.href='account.html';return}showStep(current-1)});
    summary.addEventListener('click',event=>{
      const edit=event.target.closest('[data-edit-step]');
      if(edit)showStep(Number(edit.dataset.editStep));
    });
    showStep(0);
  }
})();

/* Service subsection navigation. Existing page handlers save first, then call advance(). */
(() => {
  const pages=['service-01-brand-strategy.html','performance-marketing.html','social-media-management.html','seo-sem-geo.html','creative-content.html','ai-marketing.html','data-analytics.html','crm-email-marketing.html','growth-marketing.html','web-experience.html'];
  const file=location.pathname.split('/').pop(),stage=pages.indexOf(file);
  if(stage<0)return;
  // Keep the service pages' mobile dock to the three approved destinations.
  document.querySelectorAll('.mobile-studio-nav .mobile-nav-link').forEach(link=>{
    if(link.querySelector('small')?.textContent.trim()==='Veriler')link.remove();
  });
  // Service-page menu sheets use the same My Studio views as the desktop dock.
  const mobileMenu=document.querySelector('#mobile-menu-sheet');
  if(mobileMenu){
    const viewHref=view=>`my-studio.html?view=${view}`;
    const supportHref='my-studio.html?view=overview&support=1';
    mobileMenu.replaceChildren();
    [['Genel Bakış',viewHref('overview')],['Marka Yolculuğu',viewHref('journey')],['Projelerim',viewHref('projects')],['Sık Sorulan Sorular',viewHref('faq')],['İletişim',viewHref('contact')],['Canlı Destek · Coming Soon',supportHref]].forEach(([label,href])=>{
      const link=document.createElement('a');link.href=href;link.textContent=label;mobileMenu.append(link);
    });
  }
  const selectors={
    0:'[data-strategy-section]',1:'[data-performance-tab]',2:'[data-social-tool]',3:'[data-search-tab]',
    4:'[data-creative-tool]',5:'[data-ai-tool]',6:'[data-analytics-tool]',7:'[data-crm-tool]'
  };
  // Capsules reflect the real session progress and every service stays directly reachable.
  const progressKey='marketingStudioJourneyProgress';
  let completed=[];
  try{completed=JSON.parse(sessionStorage.getItem(progressKey)||'{"completed":[]}')?.completed||[]}catch{}
  const capsules=[...document.querySelectorAll('.service-capsules .service-capsule')];
  const capsuleSuffix='';
  capsules.forEach((capsule,index)=>{
    const done=completed.includes(index+1),current=index===stage;
    capsule.classList.toggle('complete',done);
    capsule.classList.toggle('current',current);
    capsule.classList.toggle('waiting',!done&&!current);
    const number=capsule.querySelector('span');
    if(number)number.textContent=done?'✓':String(index+1).padStart(2,'0');
    if(current)capsule.setAttribute('aria-current','step');else capsule.removeAttribute('aria-current');
    if(capsule.tagName!=='A'){
      const link=document.createElement('a');link.className=capsule.className;link.setAttribute('role','listitem');
      link.href=pages[index]+capsuleSuffix;
      while(capsule.firstChild)link.append(capsule.firstChild);
      capsule.replaceWith(link);
    }else{
      capsule.href=pages[index]+capsuleSuffix;
    }
  });
  const controls=()=>{const selector=selectors[stage];return selector?[...document.querySelectorAll(selector)]:[]};
  const activeIndex=()=>controls().findIndex(button=>button.getAttribute('aria-selected')==='true'||button.getAttribute('aria-pressed')==='true'||button.classList.contains('active')||button.classList.contains('is-active'));
  const skipKey='marketingStudioJourneySkippedSteps';
  const readSkipped=()=>{try{return JSON.parse(sessionStorage.getItem(skipKey)||'{}')||{}}catch{return {}}};
  const writeSkipped=value=>{try{sessionStorage.setItem(skipKey,JSON.stringify(value))}catch{}};
  const clearStageSkips=stageNumber=>{const value=readSkipped();delete value[stageNumber];writeSkipped(value)};
  const clearCurrentSkip=()=>{const value=readSkipped(),key=String(stage+1),index=Math.max(0,activeIndex()),items=(value[key]||[]).filter(item=>item!==index);if(items.length)value[key]=items;else delete value[key];writeSkipped(value)};
  const scrollToWorkspace=()=>{
    const panel=document.querySelector('.strategy-card:not([hidden]),[data-performance-panel]:not([hidden]),[data-social-panel]:not([hidden]),.search-panel:not([hidden]),[data-creative-panel]:not([hidden]),[data-ai-panel]:not([hidden]),[data-analytics-panel]:not([hidden]),[data-crm-panel]:not([hidden])');
    (panel||controls()[Math.max(0,activeIndex())]?.parentElement)?.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const clickNextWithoutSave=button=>{window.marketingStudioSkipping=true;try{button.click()}finally{window.marketingStudioSkipping=false}requestAnimationFrame(scrollToWorkspace)};
  const target=(nextStage,section='first')=>{
    const url=new URL(pages[nextStage],location.href),params=new URLSearchParams(location.search);
    params.delete('journeySection');params.delete('workspace');url.search=params.toString();
    if(section)url.searchParams.set('journeySection',section);
    location.href=url.pathname.split('/').pop()+(url.search?url.search:'');
  };
  window.marketingStudioIsFinalSubstep=()=>{const items=controls();return items.length===0||activeIndex()===items.length-1};
  window.marketingStudioClearCurrentSkip=clearCurrentSkip;
  window.marketingStudioHasSkippedSteps=stageNumber=>(readSkipped()[stageNumber]||[]).length>0;
  window.marketingStudioClearStageSkips=clearStageSkips;
  window.marketingStudioAdvanceSection=()=>{
    const items=controls(),index=activeIndex();
    if(items.length&&index<0)return;
    if(items.length&&index>=0&&index<items.length-1){items[index+1].click();requestAnimationFrame(scrollToWorkspace);return}
    if(stage<pages.length-1)target(stage+1,'first');
  };
  window.marketingStudioSkipSection=()=>{
    const value=readSkipped(),key=String(stage+1),skippedIndex=Math.max(0,activeIndex()),skippedItems=value[key]||[];
    if(!skippedItems.includes(skippedIndex))value[key]=[...skippedItems,skippedIndex];
    writeSkipped(value);
    if(stage===9){
      location.href='my-studio.html?view=overview';
      return;
    }
    const items=controls(),index=activeIndex();
    if(items.length&&index<0)return;
    if(items.length&&index>=0&&index<items.length-1){clickNextWithoutSave(items[index+1]);return}
    if(stage<9)target(stage+1,'first');
  };
  const primary=document.querySelector('#save-and-continue')||document.querySelector('#complete-journey');
  if(primary){
    const actions=document.createElement('div');actions.className='journey-step-actions';
    const skip=document.createElement('button');skip.type='button';skip.className='studio-primary';skip.id='skip-current-step';skip.innerHTML='Bu Adımı Atla <span aria-hidden="true">⇢</span>';
    primary.parentElement.insertBefore(actions,primary);actions.append(skip,primary);
    skip.addEventListener('click',()=>window.marketingStudioSkipSection());
    const style=document.createElement('style');style.textContent='.journey-step-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:min(100%,380px);margin-left:auto}.journey-step-actions>.studio-primary{box-sizing:border-box;width:100%;min-width:0;min-height:44px;justify-content:center;white-space:normal;text-align:center;line-height:1.2;overflow-wrap:anywhere;background-color:#CCF663;color:#0B0F2A}@media(max-width:700px){.studio-content{padding-bottom:190px!important}.strategy-actions,.performance-bottom,.growth-actions,.strategy-bottom-row,.web-actions-v2{flex-wrap:wrap}.strategy-actions.performance-actions{grid-template-columns:minmax(0,1fr)}.journey-step-actions{order:4;width:100%;max-width:none;margin-left:0;gap:8px}.journey-step-actions>.studio-primary{min-width:0;padding-left:8px;padding-right:8px}}';document.head.append(style);
  }
  document.addEventListener('click',event=>{
    const back=event.target.closest('.back-action');if(!back)return;
    const items=controls(),index=activeIndex();
    if(items.length&&index>0){event.preventDefault();items[index-1].click();requestAnimationFrame(scrollToWorkspace);return}
    if(stage>0){event.preventDefault();target(stage-1,'last')}
  },true);
  // Subsection changes participate in browser Back/Forward without requiring
  // a save or touching service completion state.
  let restoringWorkspace=false;
  const selectedWorkspace=()=>{
    const item=controls()[Math.max(0,activeIndex())];
    if(!item)return '';
    const attribute=selectors[stage].match(/data-([a-z-]+)/)?.[1]||'';
    const key=attribute.replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase());
    return key?item.dataset[key]:'';
  };
  document.addEventListener('click',event=>{
    const selector=selectors[stage];if(!selector||!event.target.closest(selector))return;
    requestAnimationFrame(()=>{
      if(restoringWorkspace)return;
      const value=selectedWorkspace();if(!value)return;
      const url=new URL(location.href);if(url.searchParams.get('workspace')===value)return;
      url.searchParams.set('workspace',value);history.pushState({workspace:value},'',url);
    });
  });
  window.addEventListener('popstate',()=>{
    const items=controls(),value=new URLSearchParams(location.search).get('workspace');
    const item=value&&items.find(candidate=>Object.values(candidate.dataset).includes(value));
    restoringWorkspace=true;
    if(item)item.click();else if(items.length)items[0].click();
    requestAnimationFrame(()=>{restoringWorkspace=false;scrollToWorkspace()});
  });
  window.addEventListener('load',()=>{
    const items=controls(),params=new URLSearchParams(location.search),entryKey=`marketingStudioJourneyEntered:${stage+1}`;
    if(!items.length)return;
    let entered=false;try{entered=sessionStorage.getItem(entryKey)==='1'}catch{}
    const requestedWorkspace=params.get('workspace');
    const requestedControl=requestedWorkspace&&items.find(item=>Object.values(item.dataset).includes(requestedWorkspace));
    restoringWorkspace=true;
    if(requestedControl)requestedControl.click();
    else if(params.get('journeySection')==='last')items.at(-1)?.click();
    else if(params.get('journeySection')==='first'||!entered)items[0].click();
    requestAnimationFrame(()=>{restoringWorkspace=false});
    try{sessionStorage.setItem(entryKey,'1')}catch{}
    const brandDefinitionEntry=stage===0&&items[0]?.dataset.strategySection==='brand-definition-card'&&!requestedWorkspace&&!params.has('journeySection');
    if(!brandDefinitionEntry)requestAnimationFrame(scrollToWorkspace);
  },{once:true});
})();

/* Keep brand onboarding data in this tab's prototype session only. */
(() => {
  const form=document.querySelector('#journey-form');
  if(!form)return;
  const storageKey='marketingStudioBrand';
  const read=()=>{try{return JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch{return null}};
  const inputs={
    brandName:form.querySelector('[name="brandName"]'),sector:form.querySelector('[name="sector"]'),story:form.querySelector('[name="story"]'),website:form.querySelector('[name="website"]'),targetMarket:form.querySelector('[name="targetMarket"]'),targetAudience:form.querySelector('[name="targetAudience"]')
  };
  const saved=read();
  if(saved){
    Object.entries(inputs).forEach(([key,input])=>{if(input&&saved[key]!=null)input.value=saved[key]});
    ['brandStatus','budget'].forEach(name=>{form.querySelectorAll(`[name="${name}"]`).forEach(input=>input.checked=input.value===saved[name])});
    form.querySelectorAll('[name="goals"]').forEach(input=>input.checked=(saved.goals||[]).includes(input.value));
    const unknown=form.querySelector('#audience-unknown');
    if(unknown){unknown.checked=Boolean(saved.audienceUnknown);unknown.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  const save=()=>{
    const data={...read()};
    Object.entries(inputs).forEach(([key,input])=>{if(input)data[key]=input.value.trim()});
    data.brandStatus=form.querySelector('[name="brandStatus"]:checked')?.value||'';
    data.budget=form.querySelector('[name="budget"]:checked')?.value||'';
    data.goals=[...form.querySelectorAll('[name="goals"]:checked')].map(input=>input.value);
    data.audienceUnknown=Boolean(form.querySelector('#audience-unknown')?.checked);
    try{sessionStorage.setItem(storageKey,JSON.stringify(data))}catch{}
  };
  form.addEventListener('input',save);
  form.addEventListener('change',save);
  document.querySelector('#step-finish')?.addEventListener('click',save);
  save();
})();
