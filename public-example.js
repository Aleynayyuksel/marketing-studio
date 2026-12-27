(() => {
  const view = document.querySelector('[data-public-example]');
  const projects = document.querySelector('#projects-view');
  if (!view || !projects || new URLSearchParams(location.search).get('example') !== 'green-form') return;
  projects.classList.add('example-only');
  view.hidden = false;
  const labels = {mission:'Misyon',vision:'Vizyon',values:'Değerler',story:'Marka hikâyesi',sector:'Sektör',targetMarket:'Hedef pazar',trends:'Trend araştırması',marketOpportunities:'Pazar fırsatları',marketRisks:'Pazar riskleri',strategicInsights:'Stratejik çıkarımlar',demographics:'Demografik özellikler',customerNeeds:'Müşteri ihtiyaçları',customerProfile:'Müşteri profili',personas:'Müşteri personaları',swotStrengths:'Güçlü yönler',swotWeaknesses:'Zayıf yönler',swotOpportunities:'Fırsatlar',swotThreats:'Tehditler',positioning:'Konumlandırma',valueProposition:'Değer önerisi',uniqueSellingProposition:'Benzersiz satış önerisi',audience:'Hedef kitle',title:'Başlık',caption:'Paylaşım metni',tags:'Etiketler',cta:'Harekete geçirici mesaj',visual:'Görsel açıklaması',date:'Tarih',topic:'Konu',notes:'Notlar',source:'Kaynak',researchDate:'Araştırma tarihi',keywords:'Anahtar kelimeler',headlines:'Başlıklar',descriptions:'Açıklamalar',hypothesis:'Hipotez',successCriteria:'Başarı kriteri',actualResult:'Gerçekleşen sonuç',budgetTotal:'Planlanan bütçe',optimizationRecommendations:'Optimizasyon önerileri',analysisNotes:'Analiz notları',channelStrategy:'Kanal stratejisi',brand:'Marka',name:'Ad',age:'Yaş',gender:'Cinsiyet',city:'Şehir',profession:'Meslek',segment:'Segment',lifestyle:'Yaşam tarzı',needs:'İhtiyaçlar',motivations:'Motivasyonlar',barriers:'Satın alma engelleri',channels:'Kanallar',products:'Ürünler',basis:'Profil dayanağı'};
  const label = key => labels[key] || key.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').replace(/^./,c=>c.toLocaleUpperCase('tr-TR'));
  const servicesHost = view.querySelector('[data-example-services]');
  const noticesHost = view.querySelector('[data-example-notices]');
  const el = (tag, text, cls) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=String(text); if(cls)n.className=cls; return n; };
  const appendValue = (host, key, value) => {
    if (value === null || value === undefined || value === '' || (Array.isArray(value)&&!value.length)) return;
    if (typeof value === 'boolean') return;
    if (typeof value === 'string' || typeof value === 'number') {
      const p=el('p'); const b=el('strong',label(key)+': '); p.append(b);
      const url=value.match(/^https?:\/\/[^\s]+$/i);
      if(url){const a=el('a',value);a.href=value;a.target='_blank';a.rel='noopener noreferrer';p.append(a);} else p.append(document.createTextNode(String(value)));
      host.append(p); return;
    }
    if (Array.isArray(value)) { value.forEach((item,i)=>appendValue(host,`${label(key)} ${i+1}`,item)); return; }
    if (typeof value==='object') {
      const section=el('section'); const h=el('h3',label(key)); section.append(h);
      Object.entries(value).forEach(([k,v])=>appendValue(section,k,v));
      if(section.childElementCount>1)host.append(section);
    }
  };
  fetch(new URL('examples/green-form-project.public.json',location.href),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Örnek proje dosyasına ulaşılamadı.');return r.json();}).then(data=>{
    data.notices.forEach(n=>noticesHost.append(el('p',n)));
    data.services.forEach(service=>{const d=el('details');const summary=el('summary',`${String(service.stage).padStart(2,'0')} — ${service.name}`);d.append(summary);const content=el('div',undefined,'public-example-service-content');Object.entries(service.content||{}).forEach(([k,v])=>appendValue(content,k,v));const saved=data.savedWork.filter(w=>Number(w.stage)===Number(service.stage));if(saved.length){const section=el('section');section.append(el('h3','Kaydedilmiş çalışmalar'));saved.forEach(w=>appendValue(section,w.workspaceLabel||'Çalışma',w.title||w.workspaceLabel||w.service));content.append(section);}d.append(content);servicesHost.append(d);});
  }).catch(()=>{servicesHost.replaceChildren(el('p','Örnek proje şu anda yüklenemiyor.'));});
})();
