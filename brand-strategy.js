(() => {
  const body=document.body;
  const dock= document.querySelector('.studio-dock');
  document.querySelector('#dock-collapse')?.addEventListener('click',()=>{
    const collapsed=body.classList.toggle('dock-collapsed');
    document.querySelector('#dock-collapse').setAttribute('aria-label',collapsed?'Menüyü genişlet':'Menüyü daralt');
  });
  document.querySelector('#mobile-menu-toggle')?.addEventListener('click',()=>{
    const sheet=document.querySelector('#mobile-menu-sheet');
    sheet.hidden=!sheet.hidden;
  });

  const form=document.querySelector('#strategy-form');
  const brandForm=document.querySelector('#brand-definition-form');
  const brandPanel=document.querySelector('#brand-definition-card');
  const status=document.querySelector('#strategy-save-status');
  const intakeKey='marketingStudioBrand';
  const strategyKey='marketingStudioStrategy';
  const getSession=key=>{try{return JSON.parse(sessionStorage.getItem(key)||'null')}catch{return null}};
  let intake=getSession(intakeKey)||{};
  const draft=getSession(strategyKey)||{};
  const text=(intake.brandName||'').trim();
  const sector=(intake.sector||'').trim();
  const market=(intake.targetMarket||'').trim();
  const audience=intake.audienceUnknown?'':(intake.targetAudience||'').trim();
  const story=(intake.story||'').trim();
  const topName=document.querySelector('#topbar-brand-name');
  if(text){
    topName.textContent=text;
    document.querySelector('.dna-card .strategy-hint').textContent='Marka tanıma aşamasındaki bilgileriniz bu alanlara aktarıldı.';
  }else{
    document.querySelector('.dna-card .strategy-hint').textContent='Marka tanıma yanıtı bu oturumda henüz bulunmuyor. Bilgileri burada girebilirsiniz.';
  }
  const initial={
    story,
    sector,
    targetMarket:market,
    customerProfile:audience,
    positionAudience:audience
  };
  Object.entries(initial).forEach(([name,value])=>{
    const input=form.elements.namedItem(name);
    if(input&&value&&!draft[name])input.value=value;
  });
  Object.entries(draft).forEach(([name,value])=>{
    if(name==='competitors'||!form.elements.namedItem(name))return;
    const input=form.elements.namedItem(name);
    if(input&&typeof value==='string')input.value=value;
  });

  const list=document.querySelector('#competitor-list');
  const empty=document.querySelector('#competitor-empty');
  const template=document.querySelector('#competitor-template');
  const competitorSelect=document.querySelector('#competitor-select');
  const comparisonBody=document.querySelector('#competitor-comparison-body');
  const comparisonEmpty=document.querySelector('#competitor-table-empty');
  const personaCards=document.querySelector('#persona-cards');
  const personaEmpty=document.querySelector('#persona-empty');
  const personaEditor=document.querySelector('#persona-editor');
  const personaPhotoInput=document.querySelector('#persona-photo-file');
  const personaPhotoStatus=document.querySelector('#persona-photo-status');
  const personaDeleteButton=document.querySelector('#delete-persona');
  const personaDeleteDialog=document.querySelector('#persona-delete-dialog');
  const makeId=()=>`entry-${globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2,8)}`}`;
  let personas=Array.isArray(draft.personas)?draft.personas.map(person=>({id:person.id||makeId(),name:'',age:'',gender:'',city:'',profession:'',title:'',segment:'',photo:'',lifestyle:'',needs:'',motivations:'',barriers:'',channels:'',products:'',basis:'hypothesis',...person})):[];
  let activePersonaId=draft.activePersonaId||'';
  const competitorFields=['name','website','type','audience','products','prices','positioning','voice','channels','strategy','strengths','weaknesses','opportunities','sources','researchDate'];
  let activeCompetitorId=draft.activeCompetitorId||'';
  const storedPositioningMap=draft.positioningMap||{};
  const positioningMap={axes:{left:storedPositioningMap.axes?.left||'Trend odaklı',right:storedPositioningMap.axes?.right||'Zamansız tasarım',bottom:storedPositioningMap.axes?.bottom||'Ulaşılabilir fiyat',top:storedPositioningMap.axes?.top||'Premium fiyat'},brand:{x:storedPositioningMap.brand?.x??null,y:storedPositioningMap.brand?.y??null},visibleCompetitorIds:Array.isArray(storedPositioningMap.visibleCompetitorIds)?storedPositioningMap.visibleCompetitorIds:[],competitors:storedPositioningMap.competitors||{}};
  const positioningDifferentiation={...(draft.positioningDifferentiation||{})};
  const makeCompetitor=(data={})=>{
    const entry=template.content.firstElementChild.cloneNode(true);
    entry.dataset.competitorId=data.id||makeId();
    entry.querySelectorAll('[data-field]').forEach(input=>{input.value=data[input.dataset.field]||''});
    entry.querySelector('.remove-competitor').addEventListener('click',()=>{entry.remove();if(activeCompetitorId===entry.dataset.competitorId)activeCompetitorId=list.querySelector('.competitor-entry')?.dataset.competitorId||'';empty.hidden=!!list.querySelector('.competitor-entry');saveDraft();renderCompetitorManager()});
    list.append(entry);
    empty.hidden=true;
    return entry;
  };
  (draft.competitors||[]).forEach(makeCompetitor);
  if(!list.querySelector('.competitor-entry'))empty.hidden=false;
  if(![...list.querySelectorAll('.competitor-entry')].some(entry=>entry.dataset.competitorId===activeCompetitorId))activeCompetitorId=list.querySelector('.competitor-entry')?.dataset.competitorId||'';

  function saveDraft(){
    const fields={...(getSession(strategyKey)||{})};
    [...form.elements].forEach(input=>{if(input.name&&input.type!=='button')fields[input.name]=input.value});
    fields.competitors=[...list.querySelectorAll('.competitor-entry')].map(entry=>({id:entry.dataset.competitorId,...Object.fromEntries([...entry.querySelectorAll('[data-field]')].map(input=>[input.dataset.field,input.value.trim()]))}));
    fields.activeCompetitorId=activeCompetitorId;
    fields.positioningMap=positioningMap;
    fields.positioningDifferentiation=positioningDifferentiation;
    syncActivePersona();
    fields.personas=personas;
    fields.activePersonaId=activePersonaId;
    try{sessionStorage.setItem(strategyKey,JSON.stringify(fields));if(status)status.textContent='Değişiklikler bu cihazın tarayıcı depolamasında tutuluyor.'}catch{if(status)status.textContent='Bu tarayıcı oturumunda kayıt kullanılamıyor.'}
  }
  const personaFieldNames=['name','age','gender','city','profession','title','segment','lifestyle','needs','motivations','barriers','channels','products','basis'];
  function syncActivePersona(){
    const person=personas.find(item=>item.id===activePersonaId);
    if(!person||!personaEditor||personaEditor.hidden)return;
    personaFieldNames.forEach(key=>{const input=personaEditor.querySelector(`[data-persona-field="${key}"]`);if(input)person[key]=input.value.trim()});
  }
  function renderPersonaCards(){
    if(!personaCards)return;
    syncActivePersona();personaCards.replaceChildren();
    const visible=personas.filter(person=>personaFieldNames.some(key=>String(person[key]||'').trim())||person.photo);
    visible.forEach(person=>{
      const card=document.createElement('button');card.type='button';card.className='persona-card';card.dataset.personaId=person.id;card.setAttribute('aria-pressed',String(person.id===activePersonaId));
      const portrait=document.createElement('span');portrait.className='persona-card-portrait';
      if(person.photo){const image=document.createElement('img');image.src=person.photo;image.alt='';portrait.append(image)}else{portrait.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>'}
      const info=document.createElement('span');info.className='persona-card-info';
      const name=document.createElement('strong');name.textContent=[person.name||'İsim ekleyin',person.age?`${person.age} yaş`: ''].filter(Boolean).join(' · ');
      const title=document.createElement('span');title.className='persona-card-title';title.textContent=person.title||'Persona başlığı ekleyin';
      const place=document.createElement('span');place.className='persona-card-place';place.textContent=[person.profession,person.city].filter(Boolean).join(' · ')||'Meslek ve şehir ekleyin';
      const segment=document.createElement('small');segment.className='persona-segment';segment.textContent=person.segment||'Segment seçilmedi';
      info.append(name,title,place,segment);card.append(portrait,info);card.addEventListener('click',()=>openPersona(person.id));personaCards.append(card);
    });
    if(personaEmpty){const editingBlank=personas.some(person=>person.id===activePersonaId)&&!visible.some(person=>person.id===activePersonaId);personaEmpty.hidden=visible.length>0||editingBlank;personaEmpty.textContent=editingBlank?'Bu persona taslağı henüz kaydedilmedi.':'Henüz persona eklenmedi.'}
  }
  function openPersona(id){
    saveDraft();activePersonaId=id;const person=personas.find(item=>item.id===id);if(!person||!personaEditor)return;
    personaEditor.hidden=false;personaFieldNames.forEach(key=>{const input=personaEditor.querySelector(`[data-persona-field="${key}"]`);if(input)input.value=person[key]||''});
    if(personaDeleteButton)personaDeleteButton.hidden=false;
    document.querySelector('#persona-editor-title').textContent=person.name?`${person.name} — Persona`: 'Yeni persona';
    if(personaPhotoStatus)personaPhotoStatus.textContent=person.photo?'Profil fotoğrafı hazır.':'Fotoğraf isteğe bağlıdır.';
    renderPersonaCards();saveDraft();
  }
  function addPersona(){
    const person={id:makeId(),name:'',age:'',gender:'',city:'',profession:'',title:'',segment:'',photo:'',lifestyle:'',needs:'',motivations:'',barriers:'',channels:'',products:'',basis:'hypothesis'};
    personas.push(person);openPersona(person.id);saveDraft();personaEditor.querySelector('[data-persona-field="name"]')?.focus();
  }
  async function compressPersonaPhoto(file){
    if(!file||!file.type.startsWith('image/'))throw new Error('Görsel dosyası seçin.');
    const source=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
    const image=await new Promise((resolve,reject)=>{const item=new Image();item.onload=()=>resolve(item);item.onerror=reject;item.src=source});
    const scale=Math.min(1,480/Math.max(image.naturalWidth,image.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/webp',.76);
  }
  document.querySelector('#add-persona')?.addEventListener('click',addPersona);
  document.querySelector('#save-persona')?.addEventListener('click',()=>{syncActivePersona();saveDraft();renderPersonaCards();window.marketingStudioSaveProject?.('audience-card');if(status)status.textContent='Persona ve hedef kitle çalışmanız kaydedildi.'});
  personaDeleteButton?.addEventListener('click',()=>{if(personas.some(person=>person.id===activePersonaId))personaDeleteDialog?.showModal()});
  document.querySelector('#cancel-delete-persona')?.addEventListener('click',()=>personaDeleteDialog?.close());
  document.querySelector('#confirm-delete-persona')?.addEventListener('click',()=>{
    const deletedIndex=personas.findIndex(person=>person.id===activePersonaId);
    if(deletedIndex<0){personaDeleteDialog?.close();return}
    syncActivePersona();personas.splice(deletedIndex,1);activePersonaId='';personaDeleteDialog?.close();
    const nextPersona=personas[Math.min(deletedIndex,personas.length-1)];
    if(nextPersona){openPersona(nextPersona.id)}else{
      personaEditor.hidden=true;personaFieldNames.forEach(key=>{const input=personaEditor.querySelector(`[data-persona-field="${key}"]`);if(input)input.value=''});if(personaPhotoInput)personaPhotoInput.value='';if(personaDeleteButton)personaDeleteButton.hidden=true;renderPersonaCards();saveDraft();
    }
    window.marketingStudioSaveProject?.('audience-card');if(status)status.textContent='Persona silindi.';
  });
  personaEditor?.addEventListener('input',()=>{saveDraft();renderPersonaCards()});
  personaEditor?.addEventListener('change',()=>{saveDraft();renderPersonaCards()});
  personaPhotoInput?.addEventListener('change',async()=>{
    const person=personas.find(item=>item.id===activePersonaId);if(!person||!personaPhotoInput.files?.[0])return;
    if(personaPhotoStatus)personaPhotoStatus.textContent='Görsel hazırlanıyor…';
    try{person.photo=await compressPersonaPhoto(personaPhotoInput.files[0]);saveDraft();renderPersonaCards();if(personaPhotoStatus)personaPhotoStatus.textContent='Sıkıştırılmış profil fotoğrafı kaydedildi.'}
    catch{if(personaPhotoStatus)personaPhotoStatus.textContent='Fotoğraf yüklenemedi. Başka bir görsel seçin.'}
  });
  renderPersonaCards();
  function renderCompetitorManager(){
    const entries=[...list.querySelectorAll('.competitor-entry')];
    entries.forEach(entry=>{entry.hidden=entry.dataset.competitorId!==activeCompetitorId});
    empty.hidden=entries.length>0;
    if(competitorSelect){competitorSelect.replaceChildren();if(!entries.length){const option=document.createElement('option');option.value='';option.textContent='Rakip seçin';competitorSelect.append(option)}entries.forEach((entry,index)=>{const data=Object.fromEntries([...entry.querySelectorAll('[data-field]')].map(input=>[input.dataset.field,input.value.trim()]));const option=document.createElement('option');option.value=entry.dataset.competitorId;option.textContent=data.name||data.website||`Yeni rakip ${index+1}`;option.selected=entry.dataset.competitorId===activeCompetitorId;competitorSelect.append(option)});competitorSelect.disabled=!entries.length}
    const saved=entries.map(entry=>Object.fromEntries([...entry.querySelectorAll('[data-field]')].map(input=>[input.dataset.field,input.value.trim()]))).filter(item=>Object.values(item).some(Boolean));
    if(comparisonBody){comparisonBody.replaceChildren();const head=comparisonBody.closest('table')?.querySelector('thead tr');if(head){head.replaceChildren();const first=document.createElement('th');first.scope='col';first.textContent='Kriter';head.append(first);saved.forEach((item,index)=>{const th=document.createElement('th');th.scope='col';th.textContent=item.name||item.website||`Rakip ${index+1}`;head.append(th)})}const rows=[['Rakip türü','type'],['Ürünler','products'],['Fiyatlar','prices'],['Hedef kitle','audience'],['Konumlandırma','positioning'],['İletişim dili','voice'],['Pazarlama kanalları','channels'],['Pazarlama stratejisi','strategy'],['Güçlü yönleri','strengths'],['Zayıf yönleri','weaknesses'],['Farklılaşma fırsatları','opportunities']];rows.forEach(([label,key])=>{const tr=document.createElement('tr');const th=document.createElement('th');th.scope='row';th.textContent=label;tr.append(th);saved.forEach(item=>{const td=document.createElement('td');td.textContent=item[key]||'—';tr.append(td)});comparisonBody.append(tr)});if(comparisonEmpty)comparisonEmpty.hidden=saved.length>0;comparisonBody.closest('.competitor-table-scroll').hidden=!saved.length}
    renderPositioningControls();
  }
  document.querySelector('#add-competitor').addEventListener('click',()=>{const entry=makeCompetitor();activeCompetitorId=entry.dataset.competitorId;saveDraft();renderCompetitorManager();entry.querySelector('[data-field="name"]')?.focus()});
  competitorSelect?.addEventListener('change',()=>{activeCompetitorId=competitorSelect.value;saveDraft();renderCompetitorManager()});
  list.addEventListener('input',()=>{saveDraft();renderCompetitorManager()});
  list.addEventListener('change',()=>{saveDraft();renderCompetitorManager()});
  renderCompetitorManager();

  function renderPositioningControls(){
    const axesInputs=[...document.querySelectorAll('[data-map-axis]')],plot=document.querySelector('#positioning-map-plot'),emptyMap=document.querySelector('#position-map-empty'),controls=document.querySelector('#positioning-competitor-controls'),diffBody=document.querySelector('#positioning-differentiation-list');
    if(!plot||!controls||!diffBody)return;
    axesInputs.forEach(input=>{input.value=positioningMap.axes[input.dataset.mapAxis]||'';input.oninput=()=>{positioningMap.axes[input.dataset.mapAxis]=input.value;document.querySelector(`[data-map-label="${input.dataset.mapAxis}"]`).textContent=input.value||'—';saveDraft()}});
    document.querySelector('#positioning-brand-label').textContent=(text||draft.brandName||'Marka').trim();
    const brandInputs=[...document.querySelectorAll('[data-brand-coordinate]')];brandInputs.forEach(input=>{const axis=input.dataset.brandCoordinate;input.value=positioningMap.brand[axis]??'';input.oninput=()=>{positioningMap.brand[axis]=input.value===''?null:Math.max(0,Math.min(100,Number(input.value)));refreshPositioningPlot();saveDraft()}});
    const entries=[...list.querySelectorAll('.competitor-entry')].map(entry=>({id:entry.dataset.competitorId,data:Object.fromEntries([...entry.querySelectorAll('[data-field]')].map(field=>[field.dataset.field,field.value.trim()]))}));
    positioningMap.visibleCompetitorIds=positioningMap.visibleCompetitorIds.filter(id=>entries.some(entry=>entry.id===id));
    controls.replaceChildren();diffBody.replaceChildren();
    if(!entries.length){controls.innerHTML='<p class="empty-state">Rakip Analizi bölümünde kayıtlı rakip bulunmuyor.</p>';diffBody.innerHTML='<tr><td colspan="2">Kayıtlı rakip bulunmuyor.</td></tr>'}
    entries.forEach((entry,index)=>{
      const name=entry.data.name||entry.data.website||`Rakip ${index+1}`,position=positioningMap.competitors[entry.id]||{x:null,y:null};positioningMap.competitors[entry.id]=position;
      const row=document.createElement('div');row.className='positioning-competitor-row';row.dataset.competitorId=entry.id;
      const checkLabel=document.createElement('label');checkLabel.className='positioning-competitor-toggle';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=positioningMap.visibleCompetitorIds.includes(entry.id);checkbox.setAttribute('aria-label',`${name} noktasını haritada göster`);const checkText=document.createElement('span');checkText.textContent=name;checkLabel.append(checkbox,checkText);
      checkbox.addEventListener('change',()=>{if(checkbox.checked&&!positioningMap.visibleCompetitorIds.includes(entry.id))positioningMap.visibleCompetitorIds.push(entry.id);if(!checkbox.checked)positioningMap.visibleCompetitorIds=positioningMap.visibleCompetitorIds.filter(id=>id!==entry.id);refreshPositioningPlot();saveDraft()});
      const coords=document.createElement('div');coords.className='positioning-coordinate-fields';['x','y'].forEach(axis=>{const label=document.createElement('label');label.className='strategy-field';const caption=document.createElement('span');caption.textContent=axis==='x'?'Yatay konum':'Dikey konum';const field=document.createElement('input');field.type='number';field.min='0';field.max='100';field.step='1';field.inputMode='numeric';field.value=position[axis]??'';field.setAttribute('aria-label',`${name} — ${caption.textContent} (0–100)`);field.addEventListener('input',()=>{position[axis]=field.value===''?null:Math.max(0,Math.min(100,Number(field.value)));refreshPositioningPlot();saveDraft()});label.append(caption,field);coords.append(label)});
      row.append(checkLabel,coords);controls.append(row);
      const tr=document.createElement('tr'),nameCell=document.createElement('th'),approachCell=document.createElement('td');nameCell.scope='row';nameCell.textContent=name;const source=document.createElement('small');source.className='positioning-source-reference';source.textContent=entry.data.opportunities?`Rakip analizindeki fırsatlar: ${entry.data.opportunities}`:'Rakip analizinde farklılaşma fırsatı girilmedi.';nameCell.append(source);const area=document.createElement('textarea');area.rows=3;area.placeholder='Konumlandırmaya özel farklılaşma yaklaşımınızı yazın.';area.value=positioningDifferentiation[entry.id]||'';area.setAttribute('aria-label',`${name} için farklılaşma yaklaşımı`);area.addEventListener('input',()=>{positioningDifferentiation[entry.id]=area.value;saveDraft()});approachCell.append(area);tr.append(nameCell,approachCell);diffBody.append(tr);
    });
    refreshPositioningPlot();saveDraft();
  }
  function refreshPositioningPlot(){
    const plot=document.querySelector('#positioning-map-plot'),emptyMap=document.querySelector('#position-map-empty');if(!plot)return;
    plot.querySelectorAll('.position-map-point').forEach(point=>point.remove());let count=0;
    const putPoint=(id,name,position,isBrand)=>{if(position?.x===null||position?.y===null||!Number.isFinite(Number(position?.x))||!Number.isFinite(Number(position?.y)))return;const point=document.createElement('button');point.type='button';point.className=`position-map-point${isBrand?' is-brand':''}`;point.textContent=name;point.setAttribute('aria-label',`${name}, yatay ${position.x}, dikey ${position.y}. Ok tuşlarıyla taşıyın.`);point.style.left=`${Math.max(0,Math.min(100,Number(position.x)))}%`;point.style.top=`${100-Math.max(0,Math.min(100,Number(position.y)))}%`;let dragging=false;const move=event=>{if(!dragging)return;const rect=plot.getBoundingClientRect(),x=Math.round(Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100))),y=Math.round(Math.max(0,Math.min(100,100-(event.clientY-rect.top)/rect.height*100)));position.x=x;position.y=y;point.style.left=`${x}%`;point.style.top=`${100-y}%`;point.setAttribute('aria-label',`${name}, yatay ${x}, dikey ${y}. Ok tuşlarıyla taşıyın.`);if(isBrand){document.querySelectorAll('[data-brand-coordinate]').forEach(field=>field.value=position[field.dataset.brandCoordinate])}else{const row=document.querySelector(`.positioning-competitor-row[data-competitor-id="${CSS.escape(id)}"]`);row?.querySelectorAll('input[type=number]').forEach((field,index)=>field.value=index===0?x:y)}saveDraft()};point.addEventListener('pointerdown',event=>{dragging=true;point.setPointerCapture(event.pointerId);move(event)});point.addEventListener('pointermove',move);point.addEventListener('pointerup',()=>{dragging=false});point.addEventListener('pointercancel',()=>{dragging=false});point.addEventListener('keydown',event=>{const step=event.shiftKey?10:1;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();position.x=Math.max(0,Math.min(100,Number(position.x)+(event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0)));position.y=Math.max(0,Math.min(100,Number(position.y)+(event.key==='ArrowDown'?-step:event.key==='ArrowUp'?step:0)));refreshPositioningPlot();saveDraft();plot.querySelector(`[data-position-point="${CSS.escape(id)}"]`)?.focus()});point.dataset.positionPoint=id;plot.append(point);count++};
    if(positioningMap.brand.x!==null&&positioningMap.brand.y!==null)putPoint('brand',(text||draft.brandName||'Marka').trim(),positioningMap.brand,true);
    [...list.querySelectorAll('.competitor-entry')].forEach((entry,index)=>{const id=entry.dataset.competitorId;if(!positioningMap.visibleCompetitorIds.includes(id))return;const fields=Object.fromEntries([...entry.querySelectorAll('[data-field]')].map(field=>[field.dataset.field,field.value.trim()]));putPoint(id,fields.name||fields.website||`Rakip ${index+1}`,positioningMap.competitors[id],false)});
    if(emptyMap)emptyMap.hidden=count>0;
  }
  const sectionButtons=[...document.querySelectorAll('[data-strategy-section]')];
  const strategySections=[brandPanel,...form.querySelectorAll('.strategy-card')].filter(Boolean);
  function selectStrategySection(sectionClass){
    const section=strategySections.find(card=>card.classList.contains(sectionClass));
    if(!section)return;
    strategySections.forEach(card=>{card.hidden=card!==section});
    form.hidden=section===brandPanel;
    sectionButtons.forEach(button=>{const active=button.dataset.strategySection===sectionClass;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active))});
    const previous=document.querySelector('#strategy-previous-step');
    if(previous)previous.disabled=sectionButtons.findIndex(button=>button.dataset.strategySection===sectionClass)<=0;
  }
  sectionButtons.forEach(button=>button.addEventListener('click',()=>selectStrategySection(button.dataset.strategySection)));
  strategySections.forEach(section=>{
    const saveButton=document.createElement('button');saveButton.type='button';saveButton.className='section-save';saveButton.textContent='Kaydet';
    saveButton.addEventListener('click',()=>section===brandPanel?saveBrandDefinition():saveDraft());section.append(saveButton);
  });
  function renderStrategyPreviews(){
    const fallbacks={brandName:text,story,sector,targetMarket:market,customerProfile:audience,positionAudience:audience};
    document.querySelectorAll('[data-strategy-preview]').forEach(node=>{
      const key=node.dataset.strategyPreview;
      const field=form.elements.namedItem(key);
      const dynamicFallbacks={brandName:(intake.brandName||'').trim(),story:(intake.story||'').trim(),sector:(intake.sector||'').trim(),targetMarket:(intake.targetMarket||'').trim(),customerProfile:intake.audienceUnknown?'':(intake.targetAudience||'').trim(),positionAudience:intake.audienceUnknown?'':(intake.targetAudience||'').trim()};
      const value=(field&&typeof field.value==='string'?field.value.trim():'')||dynamicFallbacks[key]||fallbacks[key]||'';
      node.textContent=value||'Veri yok';
    });
    const basis=form.elements.namedItem('personaBasis')?.value;
    const basisNode=document.querySelector('[data-persona-preview]');
    if(basisNode)basisNode.textContent=basis==='user-data'?'Kullanıcı verisi':'Hipotez';
    renderCompetitorManager();
  }
  const creativeIdentity=getSession('marketingStudioCreative')||{};
  const savedLogo=creativeIdentity.media?.logo;
  if(savedLogo){const logo=document.querySelector('[data-preview-logo]');if(logo){logo.src=savedLogo;logo.hidden=false}}
  selectStrategySection('brand-definition-card');
  document.querySelector('#strategy-previous-step')?.addEventListener('click',()=>{
    const index=sectionButtons.findIndex(button=>button.getAttribute('aria-pressed')==='true');
    if(index<=0)return;
    saveDraft();sectionButtons[index-1].click();
  });
  renderStrategyPreviews();
  form.addEventListener('input',event=>{saveDraft();if(event.target.matches('input,textarea,select'))renderStrategyPreviews()});
  form.addEventListener('change',event=>{saveDraft();if(event.target.matches('input,textarea,select'))renderStrategyPreviews()});
  const profileFallbacks={brandName:'Markanız',sector:'Markanızın sektörü',foundingYear:'—',headquarters:'—',businessModel:'—',targetMarket:'—',story:'—'};
  const renderBrandProfile=()=>{
    if(!brandForm)return;
    const values=Object.fromEntries([...brandForm.elements].filter(input=>input.name).map(input=>[input.name,(input.value||'').trim()]));
    document.querySelectorAll('[data-brand-profile]').forEach(node=>{const key=node.dataset.brandProfile;node.textContent=values[key]||profileFallbacks[key]||'—'});
    const initial=(values.brandName||'Markanız').trim().charAt(0).toLocaleUpperCase('tr-TR')||'M';
    const initialNode=document.querySelector('[data-brand-initial]');if(initialNode)initialNode.textContent=initial;
    if(topName)topName.textContent=values.brandName||'Markanız';
  };
  const loadBrandDefinition=()=>{
    intake=getSession(intakeKey)||{};
    [...brandForm.elements].forEach(input=>{if(input.name)input.value=intake[input.name]??''});
    renderBrandProfile();
  };
  const saveBrandDefinition=()=>{
    const requiredName=brandForm.elements.namedItem('brandName');
    if(!requiredName.checkValidity()){requiredName.reportValidity();return false}
    const existing=getSession(intakeKey)||{};
    const updated={...existing};
    [...brandForm.elements].forEach(input=>{if(input.name)updated[input.name]=input.value.trim()});
    if(existing.projectId&&String(existing.brandName||'').trim().toLocaleLowerCase('tr-TR')!==String(updated.brandName||'').trim().toLocaleLowerCase('tr-TR'))delete updated.projectId;
    const project=window.marketingStudioProjectStore?.switchBrandProject(updated);
    if(project){updated.projectId=project.id;try{sessionStorage.setItem(intakeKey,JSON.stringify(updated))}catch{return false}}
    else{try{sessionStorage.setItem(intakeKey,JSON.stringify(updated))}catch{return false}}
    intake=updated;
    // Reuse profile data as defaults only where the user has not saved a strategy-specific value.
    const savedStrategy=getSession(strategyKey)||{};
    const defaults={story:updated.story,sector:updated.sector,targetMarket:updated.targetMarket};
    Object.entries(defaults).forEach(([name,value])=>{
      if(!value||Object.prototype.hasOwnProperty.call(savedStrategy,name))return;
      const field=form.elements.namedItem(name);if(field)field.value=value;
    });
    renderBrandProfile();renderStrategyPreviews();
    if(status)status.textContent='Marka bilgileri bu sekmedeki prototip oturumuna kaydedildi.';
    return true;
  };
  if(brandForm){
    loadBrandDefinition();
    brandForm.addEventListener('input',renderBrandProfile);
    brandForm.addEventListener('change',renderBrandProfile);
    brandForm.addEventListener('submit',event=>event.preventDefault());
  }
  document.querySelector('#save-and-continue').addEventListener('click',()=>{
    const active=sectionButtons.find(button=>button.getAttribute('aria-pressed')==='true')?.dataset.strategySection;
    if(active==='brand-definition-card'){
      if(!saveBrandDefinition())return;
    }else saveDraft();
    window.marketingStudioAdvanceSection?.();
  });
})();
