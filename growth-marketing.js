(()=>{'use strict';
const KEY='marketingStudioGrowthMarketing';
const read=(key,fallback={})=>{try{return JSON.parse(sessionStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{sessionStorage.setItem(key,JSON.stringify(value))}catch{}};
const saved=read(KEY,{}),brand=read('marketingStudioBrand',{}),creative=read('marketingStudioCreative',{}),strategy=read('marketingStudioStrategy',{});
const brandName=brand.brandName||strategy.brandName||'Markanız';
document.querySelector('#topbar-brand-name').textContent=brandName;
document.querySelectorAll('[data-brand-name]').forEach(el=>el.textContent=brandName);
const logo=creative.media?.logo;
if(logo)document.querySelectorAll('[data-brand-logo]').forEach(el=>{el.src=logo;el.hidden=false});
const draft=saved.creativeDrafts||{};
for(const key of ['A','B']){
 const input=document.querySelector(`[data-growth-headline="${key}"]`),preview=document.querySelector(`[data-headline-preview="${key}"]`);
 input.value=draft[key]??(key==='A'?'Farkınızı keşfedin.':'Sıradanın ötesine geçin.');
 const update=()=>{preview.textContent=input.value.trim()||'Başlık önizlemesi';const current=read(KEY,{});current.creativeDrafts={...(current.creativeDrafts||{}),[key]:input.value};write(KEY,current)};
 input.addEventListener('input',update);update();
}
const testNoteFields=[...document.querySelectorAll('[data-growth-note]')];testNoteFields.forEach(field=>{field.value=saved.testNotes?.[field.dataset.growthNote]||'';field.addEventListener('input',()=>{const current=read(KEY,{});current.testNotes={...(current.testNotes||{}),[field.dataset.growthNote]:field.value};write(KEY,current)})});
const phaseMap={'30':['30 Gün','Keşfet','plan30'],'60':['60 Gün','Test Et','plan60'],'90':['90 Gün','Geliştir','plan90']};
const phaseButtons=[...document.querySelectorAll('[data-growth-phase]')],panel=document.querySelector('.growth-plan-readout'),period=document.querySelector('#growth-plan-period'),content=document.querySelector('#growth-plan-content'),track=document.querySelector('.growth-phase-track');
function selectPhase(day,persist=true){const [days,name,key]=phaseMap[day];phaseButtons.forEach(btn=>{const active=btn.dataset.growthPhase===day;btn.classList.toggle('active',active);btn.setAttribute('aria-selected',String(active))});period.textContent=`${days} · ${name}`;const value=strategy[key];const has=typeof value==='string'&&value.trim().length>0;content.textContent=has?value.trim():'Veri yok';panel.dataset.hasPlan=String(has);track.style.setProperty('--phase-fill',day==='30'?'0%':day==='60'?'50%':'100%');if(persist){const current=read(KEY,{});current.activePhase=day;write(KEY,current)}}
phaseButtons.forEach(btn=>btn.addEventListener('click',()=>selectPhase(btn.dataset.growthPhase)));
selectPhase(['30','60','90'].includes(saved.activePhase)?saved.activePhase:'30',false);
document.querySelector('#copy-growth-drafts').addEventListener('click',async()=>{const a=document.querySelector('[data-growth-headline="A"]').value,b=document.querySelector('[data-growth-headline="B"]').value,text=`Varyasyon A: ${a}\nVaryasyon B: ${b}`;try{await navigator.clipboard.writeText(text);document.querySelector('#growth-copy-status').textContent='Taslaklar kopyalandı.'}catch{const field=document.createElement('textarea');field.value=text;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();try{document.execCommand('copy');document.querySelector('#growth-copy-status').textContent='Taslaklar kopyalandı.'}catch{document.querySelector('#growth-copy-status').textContent='Kopyalama bu tarayıcıda kullanılamıyor.'}field.remove()}});
document.querySelector('#save-and-continue').addEventListener('click',()=>{const current=read(KEY,{});current.creativeDrafts=Object.fromEntries(['A','B'].map(k=>[k,document.querySelector(`[data-growth-headline="${k}"]`).value]));current.activePhase=document.querySelector('.growth-phase.active')?.dataset.growthPhase||'30';current.testNotes=Object.fromEntries(testNoteFields.map(field=>[field.dataset.growthNote,field.value]));write(KEY,current);window.marketingStudioAdvanceSection?.()});
document.querySelector('#dock-collapse')?.addEventListener('click',()=>document.body.classList.toggle('dock-collapsed'));document.querySelector('#mobile-menu-toggle')?.addEventListener('click',()=>{const sheet=document.querySelector('#mobile-menu-sheet');sheet.hidden=!sheet.hidden});
})();
