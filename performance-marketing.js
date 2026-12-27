(()=>{'use strict';
const KEY='marketingStudioPerformance';
const form=document.querySelector('#performance-form');if(!form)return;
const read=(key,fallback=null)=>{try{return JSON.parse(sessionStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{sessionStorage.setItem(key,JSON.stringify(value))}catch{}}
const brand=read('marketingStudioBrand',{}),strategy=read('marketingStudioStrategy',{}),saved=read(KEY,{});
const brandName=(brand.brandName||'').trim();if(brandName)document.querySelector('#topbar-brand-name').textContent=brandName;
const contextualAudience=brand.audienceUnknown?'':(brand.targetAudience||strategy.customerProfile||strategy.positionAudience||'');
const audienceField=form.elements.namedItem('audience');if(audienceField&&!audienceField.value)audienceField.value=contextualAudience;
if(brandName){const bits=[brand.sector,strategy.mission].filter(Boolean);document.querySelector('#campaign-context').textContent=bits.length?`${brandName}${brand.sector?' · '+brand.sector:''}. Kampanya taslağınızı marka hedeflerinizle uyumlu hazırlayın.`:'Marka bilgileri bu cihazın tarayıcı depolamasından kullanılabilir.'}
const state={form:{},research:read('marketingStudioAdResearch',[])};
const allControls=[...form.querySelectorAll('input,select,textarea')];
const restore=()=>{allControls.forEach(el=>{if(el.name==='platforms'){el.checked=(saved.platforms||[]).includes(el.value);return}if(el.dataset.metric){el.value=saved[el.dataset.period]?.[el.dataset.metric]??'';return}if(el.name&&Object.hasOwn(saved,el.name))el.value=saved[el.name]});};
const validHttpUrl=value=>{try{const url=new URL(String(value||'').trim());return (url.protocol==='http:'||url.protocol==='https:')&&Boolean(url.hostname&&url.hostname!=='.')}catch{return false}};
const validMetric=(key,value)=>{if(value===''||value==null)return true;const n=Number(value);return Number.isFinite(n)&&n>=0&&(!['impressions','clicks','conversions'].includes(key)||Number.isInteger(n))};
const validDuration=value=>value===''||(/^[1-9]\d*$/.test(String(value))&&Number.isSafeInteger(Number(value)));
const serialize=()=>{const out={platforms:[...form.querySelectorAll('[name="platforms"]:checked')].map(x=>x.value),current:{},compare:{}};allControls.forEach(el=>{if(el.dataset.metric){const period=el.dataset.period,key=el.dataset.metric;if(validMetric(key,el.value)){out[period][key]=el.value}else if(saved[period]&&Object.hasOwn(saved[period],key)){out[period][key]=saved[period][key]}}else if(el.name&&el.name!=='platforms'){if(el.name==='duration'&&!validDuration(el.value)){if(Object.hasOwn(saved,'duration'))out.duration=saved.duration}else out[el.name]=el.value}});document.querySelectorAll('.share-input').forEach(el=>out['share_'+el.dataset.platform]=el.value);write(KEY,out);return out};
restore();
function paintCampaign(){
 const value=(name,fallback)=>{const field=form.elements.namedItem(name);return field&&String(field.value).trim()?String(field.value).trim():fallback};
 document.querySelector('#campaign-preview-name').textContent=value('campaignName','Kampanya adı');
 document.querySelector('#campaign-preview-copy').textContent=value('adCopy','Reklam metniniz burada görünecek.');
 document.querySelector('#campaign-preview-objective').textContent=value('objective','Belirtilmedi');
 document.querySelector('#campaign-preview-audience').textContent=value('audience','Belirtilmedi');
 const duration=value('duration','');document.querySelector('#campaign-preview-duration').textContent=validDuration(duration)&&duration?`${compact(Number(duration))} gün`:'—';
 const selected=[...form.querySelectorAll('[name="platforms"]:checked')].map(input=>input.value);
 document.querySelectorAll('[data-platform-name]').forEach(node=>node.classList.toggle('is-selected',selected.includes(node.dataset.platformName)));
}
const performanceTabs=[...document.querySelectorAll('.performance-picker')],performancePanels=[...document.querySelectorAll('.performance-panel')];
function showPerformancePanel(name){performanceTabs.forEach(tab=>{const active=tab.dataset.performanceTab===name;tab.classList.toggle('is-active',active);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1});performancePanels.forEach(panel=>{panel.hidden=panel.dataset.performancePanel!==name})}
performanceTabs.forEach(tab=>tab.addEventListener('click',()=>showPerformancePanel(tab.dataset.performanceTab)));
showPerformancePanel('campaign');
const money=n=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:2}).format(n);
const compact=n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(n);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function equalShares(platforms){const base=Math.floor(100/platforms.length),extra=100-base*platforms.length;return platforms.map((_,i)=>base+(i<extra?1:0))}
function allocationsCents(total,shares){const cents=Math.max(0,Math.round(Number(total)*100)),raw=shares.map(share=>cents*share/100),parts=raw.map(Math.floor);let remainder=cents-parts.reduce((sum,n)=>sum+n,0);const order=raw.map((value,index)=>({index,fraction:value-Math.floor(value)})).sort((a,b)=>b.fraction-a.fraction);for(let i=0;i<remainder;i++)parts[order[i%order.length].index]++;return parts}
function paintBudget(data,shares){
 const box=document.querySelector('#budget-breakdown'),wrap=document.querySelector('#budget-chart-wrap'),emptyVisual=document.querySelector('#budget-empty-visual'),bar=document.querySelector('#budget-bar'),legend=document.querySelector('#budget-legend'),ring=document.querySelector('#budget-ring');
 const platforms=data.platforms||[],total=Number(data.budgetTotal),days=Number(data.duration),allocations=allocationsCents(total,shares),colorFor=platform=>platform==='Google Ads'?'#CCF663':platform==='Meta Ads'?'#F8F9FC':'#788196',colors=platforms.map(colorFor);
 if(!platforms.length){wrap.hidden=true;emptyVisual.hidden=false;return}
 emptyVisual.hidden=true;
 let offset=0;const stops=shares.map((share,i)=>{const from=offset;offset+=share;return `${colors[i%colors.length]} ${from}% ${offset}%`}).join(',');const gradient=`conic-gradient(${stops})`;
 ring.style.setProperty('--ring-fill',gradient);ring.setAttribute('aria-label',platforms.map((platform,i)=>`${platform}: ${shares[i]}%`).join(', '));document.querySelector('#budget-ring-total').textContent=total>0?money(total):'—';bar.innerHTML=platforms.map((platform,i)=>`<span class="budget-segment" style="width:${shares[i]}%;background:${colors[i%colors.length]}" title="${platform}: ${shares[i]}%"></span>`).join('');
 legend.innerHTML=platforms.map((platform,i)=>`<span class="budget-legend-item"><i style="background:${colors[i%colors.length]}"></i><span>${platform}<b>${shares[i]}%</b><small>${total>0?money(allocations[i]/100):'Tutar —'}</small></span></span>`).join('');
 box.querySelectorAll('.share-input').forEach((input,i)=>{input.closest('.budget-row').querySelector('.budget-share-label').textContent=`${shares[i]}%`;const allocation=input.closest('.budget-row').querySelector('.budget-allocation');allocation.textContent=total>0&&days>0?`${money(allocations[i]/100)} · ${money(allocations[i]/100/days)}/gün`:'—'})
 let totalLine=box.querySelector('.budget-total-line');if(total>0&&days>0){if(!totalLine){totalLine=document.createElement('div');totalLine.className='budget-total-line';box.append(totalLine)}totalLine.innerHTML=`<span>Günlük toplam plan</span><b>${money(total/days)} / gün</b>`}else totalLine?.remove();wrap.hidden=false;
}
function budget(data){
 const box=document.querySelector('#budget-breakdown'),wrap=document.querySelector('#budget-chart-wrap'),durationSummary=document.querySelector('#budget-duration-summary');
 const platforms=data.platforms||[],total=Number(data.budgetTotal),days=Number(data.duration);durationSummary.textContent=days>0?`${compact(days)} gün`:'— gün';
 if(!platforms.length){box.innerHTML='<p class="empty-state">Dağılımı planlamak için önce Kampanya Stüdyosu bölümünde reklam platformu seçin.</p>';wrap.hidden=true;document.querySelector('#budget-empty-visual').hidden=false;return}
 let shares=platforms.map(platform=>data['share_'+platform]==null?null:Number(data['share_'+platform]));
 if(shares.some(value=>value==null)){shares=equalShares(platforms)}else{const sum=shares.reduce((a,b)=>a+b,0);if(!(sum>0)){shares=equalShares(platforms)}else if(Math.abs(sum-100)>0.001){let remainder=100;shares=shares.map((value,index)=>{const next=index===shares.length-1?remainder:Math.round(value/sum*100);remainder-=next;return next})}}
 if(platforms.length===1)shares=[100];
 box.innerHTML=platforms.map((platform,index)=>`<div class="budget-row"><div class="budget-row-head"><b class="budget-platform">${platform}</b><b class="budget-share-label">${shares[index]}%</b></div><input class="share-input" data-platform="${platform}" type="range" min="0" max="100" step="1" value="${shares[index]}" ${platforms.length===1?'disabled':''} aria-label="${platform} bütçe payı yüzde"><div class="budget-allocation" data-allocation="${platform}">—</div></div>`).join('');
 box.querySelectorAll('.share-input').forEach((input,index)=>input.addEventListener('input',()=>{
  const value=Number(input.value),others=[...box.querySelectorAll('.share-input')].filter((_,i)=>i!==index),old=others.map(other=>Number(other.value)),oldTotal=old.reduce((a,b)=>a+b,0),remainder=100-value;let left=remainder;
  others.forEach((other,i)=>{const next=i===others.length-1?left:(oldTotal?Math.round(old[i]/oldTotal*remainder):Math.floor(remainder/others.length));other.value=String(next);left-=next});
  const fresh=serialize(),nextShares=[...box.querySelectorAll('.share-input')].map(slider=>Number(slider.value));paintBudget(fresh,nextShares);
 }));
 paintBudget(data,shares);
}

const definitions=[['ROAS','Reklam harcamasının kaç katı gelir elde edildiğini gösterir.',d=>d.spend>0&&d.revenue!=null?d.revenue/d.spend:null,'x'],['CPC','Her bir tıklamanın ortalama maliyetidir.',d=>d.clicks>0&&d.spend!=null?d.spend/d.clicks:null,'₺'],['CTR','Gösterimlerin yüzde kaçının tıklamaya dönüştüğüdür.',d=>d.impressions>0&&d.clicks!=null?d.clicks/d.impressions*100:null,'%'],['CPA','Bir dönüşüm elde etmek için harcanan tutardır.',d=>d.conversions>0&&d.spend!=null?d.spend/d.conversions:null,'₺'],['CPM','Bin gösterim başına reklam maliyetidir.',d=>d.impressions>0&&d.spend!=null?d.spend/d.impressions*1000:null,'₺'],['CVR','Tıklamaların yüzde kaçının dönüşüm sağladığıdır.',d=>d.clicks>0&&d.conversions!=null?d.conversions/d.clicks*100:null,'%']];
const periodData=(data,id)=>{const p=data[id]||{};return Object.fromEntries(['spend','revenue','impressions','clicks','conversions'].map(k=>{const raw=p[k];if(raw===''||raw==null)return[k,null];const n=Number(raw);return[k,Number.isFinite(n)&&n>=0&&(!['impressions','clicks','conversions'].includes(k)||Number.isInteger(n))?n:null]}))};
const formatMetric=(v,suffix)=>v==null||!Number.isFinite(v)?'—':`${compact(v)}${suffix==='₺'?` ${suffix}`:suffix}`;
function metrics(data){const a=periodData(data,'current'),b=periodData(data,'compare'),results=document.querySelector('#metric-results');results.innerHTML=definitions.map(([name,explain,calc,suffix])=>{const av=calc(a),bv=calc(b);return `<article class="metric-card"><strong>${name}</strong><span>${explain}</span><div class="metric-period"><span>Güncel</span><b>${formatMetric(av,suffix)}</b></div><div class="metric-period"><span>Karşılaştırma</span><b>${formatMetric(bv,suffix)}</b></div></article>`}).join('')}
function drawResearch(){const target=document.querySelector('#research-list');if(!state.research.length){target.innerHTML='<p class="empty-state">Henüz reklam araştırma notu yok.</p>';return}target.innerHTML=state.research.map((x,i)=>`<article class="research-item"><a href="${escapeHTML(x.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.url)}</a><button class="research-remove" type="button" data-remove="${i}" aria-label="Araştırma notunu sil">Kaldır</button>${x.note?`<p>${escapeHTML(x.note)}</p>`:''}</article>`).join('');target.querySelectorAll('[data-remove]').forEach(btn=>btn.addEventListener('click',()=>{state.research.splice(Number(btn.dataset.remove),1);write('marketingStudioAdResearch',state.research);drawResearch()}))}
function refresh(){const d=serialize();budget(d);const inputs={...d,current:{...d.current},compare:{...d.compare}};for(const el of allControls)if(el.dataset.metric)inputs[el.dataset.period][el.dataset.metric]=el.value;metrics(inputs);const day=document.querySelector('#budget-duration-summary');if(day)day.textContent=Number(d.duration)>0?`${compact(Number(d.duration))} gün`:'— gün'}
allControls.forEach(el=>el.addEventListener('input',()=>{refresh();paintCampaign()}));allControls.forEach(el=>el.addEventListener('change',()=>{refresh();paintCampaign()}));
drawResearch();refresh();paintCampaign();
document.querySelector('#save-research').addEventListener('click',()=>{const url=document.querySelector('#research-url'),note=document.querySelector('#research-note');if(!validHttpUrl(url.value)){url.setCustomValidity('Geçerli bir http:// veya https:// adresi girin.');url.reportValidity();url.focus();return}url.setCustomValidity('');state.research.unshift({url:url.value.trim(),note:note.value.trim()});write('marketingStudioAdResearch',state.research);url.value='';note.value='';drawResearch()});
document.querySelector('#save-and-continue').addEventListener('click',()=>{const duration=form.elements.namedItem('duration');if(!validDuration(duration.value)){duration.setCustomValidity('Kampanya süresi pozitif tam gün olmalı.');duration.reportValidity();duration.focus();document.querySelector('#performance-save-status').textContent='Kampanya süresini pozitif tam gün olarak girin.';return}duration.setCustomValidity('');serialize();document.querySelector('#performance-save-status').textContent='Taslak bu cihazın tarayıcı depolamasında kaydedildi.';window.marketingStudioAdvanceSection?.()});
document.querySelector('#dock-collapse')?.addEventListener('click',()=>document.body.classList.toggle('dock-collapsed'));
document.querySelector('#mobile-menu-toggle')?.addEventListener('click',()=>{const sheet=document.querySelector('#mobile-menu-sheet');sheet.hidden=!sheet.hidden});
})();
