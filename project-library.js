/* Local project index for existing service drafts and unified brand projects */
(() => {
  const rawGet = Storage.prototype.getItem;
  const rawSet = Storage.prototype.setItem;
  const registryKey = 'marketingStudioProjects';
  const actualKey = key => key;
  const read = key => {
    try { return JSON.parse(rawGet.call(sessionStorage, actualKey(key)) || 'null'); }
    catch { return null; }
  };
  const write = (key, value) => {
    window.marketingStudioPersistenceFailed = false;
    try {
      const encoded = JSON.stringify(value);
      rawSet.call(sessionStorage, actualKey(key), encoded);
      return !window.marketingStudioPersistenceFailed;
    } catch { return false; }
  };
  const configs = [
    { stage: 1, name: 'Marka Stratejisi', file: 'service-01-brand-strategy.html', key: 'marketingStudioStrategy', selector: '[data-strategy-section]', labels: { 'dna-card': 'Marka DNA', 'market-card': 'Pazar Araştırması', 'competitor-card': 'Rakip Analizi', 'audience-card': 'Hedef Kitle', 'swot-card': 'SWOT Analizi', 'positioning-card': 'Marka Konumlandırması', 'identity-card': 'Marka Kimliği', 'roadmap-card': 'Strateji Yol Haritası' } },
    { stage: 2, name: 'Performans Pazarlaması', file: 'performance-marketing.html', key: 'marketingStudioPerformance', selector: '[data-performance-tab]', labels: { campaign: 'Kampanya Stüdyosu', budget: 'Bütçe Planlayıcı', analysis: 'Performans Analizi' } },
    { stage: 3, name: 'Sosyal Medya Yönetimi', file: 'social-media-management.html', key: 'marketingStudioSocial', selector: '[data-social-tool]', labels: { content: 'İçerik Stüdyosu', calendar: 'İçerik Takvimi', research: 'Araştırma Merkezi', community: 'Topluluk Yönetimi' } },
    { stage: 4, name: 'SEO, SEM & GEO', file: 'seo-sem-geo.html', key: 'marketingStudioSearchService', selector: '[data-search-tab]', labels: { seo: 'SEO', sem: 'SEM', geo: 'GEO' } },
    { stage: 5, name: 'Kreatif & İçerik', file: 'creative-content.html', key: 'marketingStudioCreative', selector: '[data-creative-tool]', labels: { identity: 'Marka Kimliği', design: 'Tasarım Stüdyosu', ideas: 'Fikir Stüdyosu' } },
    { stage: 6, name: 'Yapay Zekâ Pazarlaması', file: 'ai-marketing.html', key: 'marketingStudioAIMarketing', selector: '[data-ai-tool]', labels: { prompts: 'Komut Stüdyosu', memory: 'Marka Hafızası', tools: 'Araç Kütüphanesi' } },
    { stage: 7, name: 'Veri & Pazarlama Analitiği', file: 'data-analytics.html', key: 'marketingStudioAnalytics', selector: '[data-analytics-tool]', labels: { performance: 'Performans Analizi', channels: 'Kanal Performansı', data: 'Veri Merkezi' } },
    { stage: 8, name: 'CRM & E-posta Pazarlaması', file: 'crm-email-marketing.html', key: 'marketingStudioCRMEmail', selector: '[data-crm-tool]', labels: { email: 'E-posta Stüdyosu', strategy: 'Müşteri Stratejisi' } },
    { stage: 9, name: 'Büyüme Pazarlaması', file: 'growth-marketing.html', key: 'marketingStudioGrowthMarketing', labels: { growth: 'Büyüme Stüdyosu' } },
    { stage: 10, name: 'Web & Dijital Deneyim', file: 'web-experience.html', key: 'marketingStudioWebExperience', labels: { web: 'Web Tasarım Stüdyosu' } }
  ];
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const activeConfig = () => configs.find(item => item.file === location.pathname.split('/').pop());
  const activeWorkspace = config => {
    if (!config.selector) return 'growth';
    const button = [...document.querySelectorAll(config.selector)].find(item => item.getAttribute('aria-selected') === 'true' || item.getAttribute('aria-pressed') === 'true' || item.classList.contains('active') || item.classList.contains('is-active'));
    return button ? button.getAttribute([...button.attributes].find(attr => attr.name.startsWith('data-') && attr.name !== 'data-')?.name) || Object.values(button.dataset)[0] : Object.keys(config.labels)[0];
  };
  const hasWork = (config, workspace, state) => {
    if (!state || typeof state !== 'object') return false;
    if (config.stage === 1) {
      const directFields = Object.entries(state).some(([key, value]) => !['competitors', 'activeCompetitorId', 'personas', 'activePersonaId'].includes(key) && typeof value === 'string' && value.trim() && value.trim() !== '—');
      const competitorFields = Array.isArray(state.competitors) && state.competitors.some(item => item && Object.entries(item).some(([key, value]) => key !== 'id' && typeof value === 'string' && value.trim()));
      const personaFields = Array.isArray(state.personas) && state.personas.some(person => person && Object.entries(person).some(([key, value]) => key !== 'id' && typeof value === 'string' && value.trim()));
      return directFields || competitorFields || personaFields;
    }
    if (config.stage === 2) return workspace === 'campaign' ? Boolean(state.campaignName?.trim() || state.adCopy?.trim()) : workspace === 'budget' ? Boolean(state.budgetTotal?.trim() || Object.keys(state).some(key => key.startsWith('share_') && state[key] !== '')) : ['current', 'compare'].some(period => Object.values(state[period] || {}).some(value => String(value ?? '').trim()));
    if (config.stage === 3) return workspace === 'content' ? Boolean(state.posts?.length || state.form?.title?.trim() || state.form?.caption?.trim()) : workspace === 'calendar' ? Boolean(state.posts?.length) : workspace === 'research' ? Boolean(state.trends?.length || state.competitors?.length || state.influencers?.length) : Boolean(state.form?.replyDrafts?.trim());
    if (config.stage === 4) return workspace === 'seo' ? Boolean(state.keywords?.length || state.competitors?.length || state.opportunities?.length) : workspace === 'sem' ? Boolean(state.headlines?.some(Boolean) || state.descriptions?.some(Boolean)) : Boolean(state.reviews?.length);
    if (config.stage === 5) return workspace === 'ideas' ? Boolean(state.scenes?.length || state.inspirations?.length || state.fields?.copyAd?.trim()) : workspace === 'identity' ? Boolean(state.fields?.designBrand?.trim() || state.media?.logo) : Boolean(state.fields?.designTitle?.trim() || state.media?.product || state.media?.design);
    if (config.stage === 6) return workspace === 'tools' ? false : workspace === 'memory' ? Boolean(state.memory && Object.values(state.memory).some(value => typeof value === 'string' && value.trim())) : Boolean(state.commands?.length || state.studio?.preview?.trim());
    if (config.stage === 7) return Boolean(state.records?.length);
    if (config.stage === 8) return workspace === 'strategy' ? Boolean(state.groupPlans && Object.values(state.groupPlans).some(plan => plan && Object.values(plan).some(value => typeof value === 'string' && value.trim()))) : Boolean(state.templates && Object.values(state.templates).some(template => template && Object.values(template).some(value => typeof value === 'string' && value.trim())));
    if (config.stage === 9) return Boolean(state.creativeDrafts && Object.values(state.creativeDrafts).some(value => String(value || '').trim()));
    return Boolean(state.fields && (state.fields.title?.trim() || state.fields.description?.trim()) || state.vitrine?.title?.trim() || state.vitrine?.description?.trim());
  };
  const workTitle = (config, workspace, state) => {
    const candidates = [state?.campaignName, state?.form?.title, state?.posts?.at?.(-1)?.title, state?.fields?.designTitle, state?.commands?.at?.(-1)?.title, state?.templates?.[state?.activeTemplate]?.heading, state?.creativeDrafts?.A, state?.fields?.title, state?.vitrine?.title];
    const text = candidates.find(value => typeof value === 'string' && value.trim());
    if (text) return text.trim().replace(/\s+/g, ' ').slice(0, 72);
    return config.labels[workspace] || config.labels.growth || 'Pazarlama çalışması';
  };
  const currentHref = (config, workspace, id) => {
    const url = new URL(config.file, location.href);
    if (config.selector) url.searchParams.set('workspace', workspace);
    url.searchParams.set('project', id);
    return url.pathname.split('/').pop() + url.search;
  };
  const notifySaved = wasUpdate => {
    const status = document.querySelector('#strategy-save-status,#performance-save-status,#social-save-status,#search-save-status,#creative-save-status,#ai-save-status,.strategy-actions .session-note,.performance-bottom .session-note,.growth-actions .session-note,.web-actions-v2 .session-note');
    const message = wasUpdate ? 'Çalışmanız güncellendi.' : 'Çalışmanız Projelerim alanına kaydedildi.';
    if (status) { status.textContent = message; return; }
    let toast = document.querySelector('#project-save-feedback');
    if (!toast) {
      toast = document.createElement('div'); toast.id = 'project-save-feedback'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
      Object.assign(toast.style, { position: 'fixed', zIndex: '120', right: '24px', bottom: '24px', maxWidth: 'min(360px,calc(100vw - 32px))', padding: '12px 16px', border: '1px solid rgba(204,246,99,.5)', borderRadius: '12px', background: '#0B0F2A', color: '#fff', boxShadow: '0 12px 32px rgba(11,15,42,.2)', font: '500 13px/1.4 Inter,sans-serif' });
      document.body.append(toast);
    }
    toast.textContent = message; clearTimeout(toast._hideTimer); toast._hideTimer = setTimeout(() => toast.remove(), 3200);
  };
  const upsert = (config, workspace) => {
    const state = read(config.key);
    if (!hasWork(config, workspace, state)) return false;
    const brand = read('marketingStudioBrand') || {};
    const projectStore = window.marketingStudioProjectStore;
    let mainProject = null;
    if (projectStore && brand.brandName) {
      mainProject = projectStore.ensureMainProject(brand);
      if (mainProject && !brand.projectId) {
        brand.projectId = mainProject.id;
        write('marketingStudioBrand', brand);
      }
    }
    const id = mainProject ? `${mainProject.id}:${config.stage}:${workspace || 'growth'}` : `${config.stage}:${workspace || 'growth'}`;
    const records = Array.isArray(read(registryKey)) ? read(registryKey) : [];
    const existingIndex = records.findIndex(record => record.id === id || (mainProject && record.mainProjectId === mainProject.id && record.stage === config.stage && record.workspace === workspace));
    const oldRecord = records[existingIndex];
    const entry = { id, stage: config.stage, workspace, workspaceLabel: config.labels[workspace] || config.labels.growth, service: `${String(config.stage).padStart(2, '0')} — ${config.name}`, title: oldRecord?.title || workTitle(config, workspace, state), brand: brand.brandName || '', mainProjectId: mainProject?.id || oldRecord?.mainProjectId || '', storageKey: config.key, updatedAt: new Date().toISOString(), href: currentHref(config, workspace, id) };
    if (oldRecord) records[existingIndex] = { ...oldRecord, ...entry };
    else records.unshift(entry);
    if (!write(registryKey, records)) return false;
    if (mainProject && projectStore) projectStore.refreshMainProject(mainProject.id, brand);
    notifySaved(Boolean(oldRecord));
    return true;
  };
  window.marketingStudioSaveProject = (workspaceOverride) => {
    const config = activeConfig();
    return config ? upsert(config, workspaceOverride || activeWorkspace(config)) : false;
  };

  const config = activeConfig();
  if (config && window.marketingStudioAdvanceSection) {
    const advance = window.marketingStudioAdvanceSection;
    window.marketingStudioAdvanceSection = (...args) => {
      window.marketingStudioSaveProject();
      return advance(...args);
    };
  }
  if (config) {
    const requestedWorkspace = params.get('workspace');
    if (requestedWorkspace && config.selector) setTimeout(() => {
      const control = [...document.querySelectorAll(config.selector)].find(item => Object.values(item.dataset).includes(requestedWorkspace));
      if (control && !(control.getAttribute('aria-selected') === 'true' || control.getAttribute('aria-pressed') === 'true' || control.classList.contains('active') || control.classList.contains('is-active'))) control.click();
    }, 0);
    const saveButtons = '#add-content,#add-keyword,#save-command,#save-email-draft,#save-group-plan,#save-trend,#save-competitor,#add-influencer,#add-seo-competitor,#add-opportunity,#save-geo-review,.section-save';
    document.addEventListener('click', event => {
      const button = event.target.closest(saveButtons);
      if (!button) return;
      queueMicrotask(() => window.marketingStudioSaveProject());
    });
    document.addEventListener('submit', event => {
      if (event.target?.id === 'record-form') queueMicrotask(() => window.marketingStudioSaveProject('data'));
    });
  }

  const library = document.querySelector('#projects-view .projects-card-grid');
  if (!library) return;
  const projectStore = window.marketingStudioProjectStore;
  const activeBrand = projectStore?.readJSON('marketingStudioBrand');
  if (activeBrand?.brandName && projectStore) {
    const mainProject = projectStore.ensureMainProject(activeBrand, { touch: false, capture: false });
    if (mainProject && !activeBrand.projectId) projectStore.writeJSON('marketingStudioBrand', { ...activeBrand, projectId: mainProject.id });
  }
  const records = (Array.isArray(read(registryKey)) ? read(registryKey) : []).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  const empty = document.querySelector('#projects-view .projects-empty-results');
  const templateSection = document.querySelector('#projects-template-preview');
  const recentGrid = document.querySelector('#overview-recent-grid');
  const recentEmpty = document.querySelector('#overview-recent-empty');
  if (recentGrid && !document.querySelector('#overview-project-preview-styles')) {
    const previewStyles = document.createElement('style'); previewStyles.id = 'overview-project-preview-styles';
    const sharedRules = [];
    const collectPreviewRules = (rules, media = []) => {
      for (const rule of rules) {
        if (rule.type === CSSRule.STYLE_RULE) {
          if (!rule.selectorText?.includes('body.my-studio-page #projects-view') || !/\.project-template-(?:frame|visual|details)|\.template-/.test(rule.selectorText)) continue;
          const copied = rule.cssText.replaceAll('body.my-studio-page #projects-view', 'body.my-studio-page #overview-view');
          sharedRules.push(`${media.map(query => `@media ${query}{`).join('')}${copied}${'}'.repeat(media.length)}`);
          continue;
        }
        if (rule.cssRules) { collectPreviewRules(rule.cssRules, rule.conditionText ? [...media, rule.conditionText] : media); continue; }
      }
    };
    for (const sheet of document.styleSheets) { try { collectPreviewRules(sheet.cssRules); } catch {} }
    previewStyles.textContent = sharedRules.join('\n'); document.head.append(previewStyles);
  }
  if (templateSection) templateSection.hidden = true;
  if (!records.length && recentEmpty) recentEmpty.hidden = false;
  if (empty) empty.hidden = records.length > 0;
  library.replaceChildren();
  records.forEach(record => {
    const template = templateSection?.querySelectorAll('.project-template-card')[record.stage - 1];
    if (!template) return;
    const card = document.createElement('article');
    card.className = 'project-template-card project-real-card';
    card.dataset.projectId = record.id;
    card.dataset.projectStage = String(record.stage);
    card.dataset.projectWorkspace = record.workspace || '';
    card.dataset.projectUpdated = record.updatedAt || '';
    card.dataset.projectFolder = record.folderId || '';
    const link = document.createElement('a');
    link.className = 'project-template-open';
    link.href = record.href;
    link.setAttribute('aria-label', `${record.title} çalışmasını aç`);
    const frame = template.querySelector('.project-template-frame').cloneNode(true);
    const menu = frame.querySelector('.project-template-menu');
    if (menu) {
      menu.remove();
      const actionsButton = document.createElement('button');
      actionsButton.type = 'button'; actionsButton.className = 'project-template-menu';
      actionsButton.setAttribute('aria-label', `${record.title} proje işlemleri`); actionsButton.setAttribute('aria-haspopup', 'menu'); actionsButton.setAttribute('aria-expanded', 'false');
      actionsButton.innerHTML = '<span></span><span></span><span></span>';
      card.append(actionsButton);
    }
    const visual = frame.querySelector('.project-template-visual');
    const linkedProject = record.mainProjectId ? window.marketingStudioProjectStore?.mainProjects().find(project => project.id === record.mainProjectId) : null;
    const state = linkedProject?.data?.[record.storageKey] || read(record.storageKey) || {};
    const previewTitle = record.title;
    visual.dataset.savedProject = record.id;
    const actualImage = record.stage === 3 ? state.contentImage || state.posts?.at?.(-1)?.image : record.stage === 5 ? state.media?.design || state.media?.product : record.stage === 8 ? state.templates?.[state.activeTemplate]?.image : record.stage === 10 ? state.fields?.image || state.vitrine?.image : '';
    if (typeof actualImage === 'string' && /^(data:image\/|https?:\/\/|assets\/)/i.test(actualImage)) {
      const img = document.createElement('img'); img.className = 'project-preview-user-image'; img.src = actualImage; img.alt = ''; img.loading = 'lazy'; visual.prepend(img);
    }
    const dynamicText = record.stage === 2 ? visual.querySelector('.template-ad-window>b') : record.stage === 4 ? visual.querySelector('.template-search-ad>b') : record.stage === 5 ? visual.querySelector('.template-creative-art>span') : record.stage === 6 ? visual.querySelector('.template-prompt-sheet>b') : record.stage === 8 ? visual.querySelector('.template-email>b') : record.stage === 10 ? visual.querySelector('.template-web-screen>b') : null;
    if (dynamicText) dynamicText.textContent = previewTitle;
    const details = document.createElement('div'); details.className = 'project-template-details';
    details.innerHTML = `<h3>${escapeHTML(previewTitle)}</h3><p>${escapeHTML(record.service)} · ${escapeHTML(record.workspaceLabel)}</p><div><span>${escapeHTML(record.brand || 'Marka belirtilmedi')} · Kaydedildi</span><time datetime="${escapeHTML(record.updatedAt)}"></time></div>`;
    const dateNode = details.querySelector('time');
    const date = new Date(record.updatedAt);
    dateNode.textContent = Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
    link.append(frame, details); card.prepend(link); library.append(card);
  });
  const mainGrid = document.querySelector('#main-brand-project-grid');
  const mainSection = document.querySelector('#main-brand-project-section');
  if (mainGrid && mainSection && window.marketingStudioProjectStore) {
    const store = window.marketingStudioProjectStore;
    const safeText = value => String(value ?? '');
    const openMainProject = project => {
      document.querySelector('#main-project-work-dialog')?.remove();
      const dialog = document.createElement('dialog'); dialog.id = 'main-project-work-dialog'; dialog.className = 'project-action-dialog main-project-work-dialog';
      const shell = document.createElement('div'); shell.className = 'project-action-dialog-card';
      const eyebrow = document.createElement('p'); eyebrow.className = 'project-action-eyebrow'; eyebrow.textContent = 'BÜTÜNLEŞİK MARKA PROJESİ';
      const title = document.createElement('h2'); title.textContent = project.name;
      const summary = document.createElement('p'); summary.className = 'main-project-summary'; summary.textContent = `${(project.progress?.completed || []).length}/10 hizmet tamamlandı · Son kayıt ${new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' }).format(new Date(project.updatedAt))}`;
      const list = document.createElement('div'); list.className = 'main-project-service-list';
      const completed = new Set(project.progress?.completed || []);
      const skipped = project.data?.marketingStudioJourneySkippedSteps || store.readJSON('marketingStudioJourneySkippedSteps', {}) || {};
      store.serviceConfigs.forEach(config => {
        const row = document.createElement('section'); row.className = 'main-project-service-row';
        const rowHead = document.createElement('div'); rowHead.className = 'main-project-service-head';
        const name = document.createElement('strong'); name.textContent = `${String(config.stage).padStart(2, '0')} · ${config.name}`;
        const status = document.createElement('span'); status.className = `main-project-status${completed.has(config.stage) ? ' is-complete' : ''}`;
        status.textContent = completed.has(config.stage) ? 'Tamamlandı' : (Array.isArray(skipped[config.stage]) && skipped[config.stage].length ? 'Atlandı · tamamlanmadı' : 'Tamamlanmadı');
        rowHead.append(name, status); row.append(rowHead);
        const works = store.records().filter(record => record.mainProjectId === project.id && record.stage === config.stage).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
        if (works.length) {
          works.forEach(work => { const anchor = document.createElement('a'); anchor.className = 'main-project-work-link'; anchor.href = work.href; anchor.textContent = `${safeText(work.workspaceLabel || config.name)} · ${safeText(work.title)}`; row.append(anchor); });
        } else {
          const emptyLine = document.createElement('p'); emptyLine.className = 'main-project-no-work'; emptyLine.textContent = completed.has(config.stage) ? 'Hizmet tamamlandı; ayrı çalışma kaydı bulunmuyor.' : 'Bu hizmette kayıtlı çalışma yok.'; row.append(emptyLine);
        }
        list.append(row);
      });
      const actions = document.createElement('div'); actions.className = 'project-action-dialog-buttons';
      const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Kapat'; close.addEventListener('click', () => dialog.close());
      actions.append(close); shell.append(eyebrow, title, summary, list, actions); dialog.append(shell); document.body.append(dialog);
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener('close', () => dialog.remove(), { once: true }); dialog.showModal();
    };
    const renderMainCards = () => {
      const projects = store.mainProjects().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
      mainSection.hidden = projects.length === 0;
      mainGrid.replaceChildren();
      projects.forEach(project => {
      const source = templateSection?.querySelector('.project-template-card');
      if (!source) return;
      const card = source.cloneNode(true);
      card.classList.add('project-real-card', 'main-brand-project-card');
      card.dataset.projectId = project.id;
      const sourceButton = card.querySelector('.project-template-menu');
      sourceButton?.remove();
      const visual = card.querySelector('.project-template-visual');
      if (visual) {
        visual.classList.add('main-brand-project-visual');
        visual.querySelector('.template-index')?.replaceChildren(document.createTextNode('MARKA PROJESİ'));
        visual.querySelector('.template-caption')?.replaceChildren(document.createTextNode('BÜTÜNLEŞİK ÇALIŞMA ALANI'));
        if (project.coverImage && /^(data:image\/|https?:\/\/|assets\/)/i.test(project.coverImage)) {
          const image = document.createElement('img'); image.className = 'project-preview-user-image'; image.src = project.coverImage; image.alt = ''; visual.prepend(image);
        }
      }
      const link = document.createElement('a');
      link.className = 'project-template-open main-brand-project-open'; link.href = '#main-brand-project'; link.setAttribute('aria-label', `${project.name} ana marka projesini görüntüle`);
      const frame = card.querySelector('.project-template-frame');
      if (frame) link.append(frame);
      card.prepend(link);
      const details = card.querySelector('.project-template-details');
      const completed = (project.progress?.completed || []).filter(n => Number.isInteger(n) && n >= 1 && n <= 10).length;
      details.innerHTML = `<h3></h3><p></p><div><span></span><time></time></div><button class="main-project-view" type="button">Projeyi Görüntüle <span aria-hidden="true">↗</span></button>`;
      details.querySelector('h3').textContent = project.name;
      details.querySelector('p').textContent = `Gerçek ilerleme · ${completed}/10 hizmet`;
      details.querySelector('div span').textContent = `${completed}/10 tamamlandı · Kaydedildi`;
      const dateNode = details.querySelector('time');
      dateNode.dateTime = project.updatedAt || '';
      const date = new Date(project.updatedAt);
      dateNode.textContent = Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
      card.addEventListener('click', event => { if (event.target.closest('.main-project-view') || event.target.closest('.main-brand-project-open')) { event.preventDefault(); openMainProject(project); } });
        mainGrid.append(card);
      });
    };
    renderMainCards();
    window.marketingStudioRefreshMainProjects = renderMainCards;
    const exportButton = document.querySelector('[data-project-export]');
    const importButton = document.querySelector('[data-project-import]');
    const fileInput = document.querySelector('[data-project-import-file]');
    const announce = message => {
      let toast = document.querySelector('#project-action-feedback');
      if (!toast) { toast = document.createElement('div'); toast.id = 'project-action-feedback'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); Object.assign(toast.style, { position: 'fixed', zIndex: '9999', right: '20px', bottom: '20px', maxWidth: 'min(360px,calc(100vw - 32px))', padding: '12px 16px', border: '1px solid rgba(204,246,99,.55)', borderRadius: '12px', background: '#0B0F2A', color: '#fff', font: '500 13px/1.4 Inter,sans-serif' }); document.body.append(toast); }
      toast.textContent = message; clearTimeout(toast._timer); toast._timer = setTimeout(() => toast.remove(), 4200);
    };
    exportButton?.addEventListener('click', () => {
      const available = store.mainProjects();
      if (!available.length) { announce('Önce Marka Tanımlama adımında marka bilgilerinizi kaydedin.'); return; }
      const download = project => {
        const payload = store.captureProject(project);
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${project.name.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, '-')}-marketing-studio.json`; document.body.append(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 1200); announce('Marka projesi JSON yedeği indirildi.');
      };
      if (available.length === 1) { download(available[0]); return; }
      const chooser = document.createElement('dialog'); chooser.className = 'project-action-dialog'; const form = document.createElement('form'); form.className = 'project-action-dialog-card'; form.method = 'dialog';
      const heading = document.createElement('h2'); heading.textContent = 'Dışa aktarılacak projeyi seçin'; form.append(heading);
      available.forEach(project => { const button = document.createElement('button'); button.type = 'button'; button.className = 'main-project-chooser'; button.textContent = project.name; button.addEventListener('click', () => { chooser.close(); download(project); }); form.append(button); });
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Vazgeç'; cancel.addEventListener('click', () => chooser.close()); form.append(cancel); chooser.append(form); document.body.append(chooser); chooser.addEventListener('close', () => chooser.remove(), { once: true }); chooser.showModal();
    });
    importButton?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', async () => {
      const file = fileInput.files?.[0]; if (!file) return;
      try {
        const payload = JSON.parse(await file.text());
        if (payload?.format !== 'marketing-studio-project' || payload.version !== 1 || !payload.project?.id || !payload.project?.name || !payload.data || typeof payload.data !== 'object') throw new Error('Bu dosya Marketing Studio proje yedeği değil.');
        const expectedScope = store.demo ? 'demo:elf' : 'personal';
        if (payload.scope !== expectedScope) throw new Error('Bu yedek başka bir kayıt kapsamına ait.');
        const current = store.mainProjects();
        const existing = current.find(project => project.id === payload.project.id);
        if (existing && !window.confirm(`${payload.project.name} projesi zaten var. Mevcut projeyi yedekle değiştirmek istiyor musunuz?`)) { announce('İçe aktarma iptal edildi; mevcut proje korundu.'); return; }
        const importedRecords = Array.isArray(payload.data.marketingStudioProjects) ? payload.data.marketingStudioProjects.filter(record => record.mainProjectId === payload.project.id || record.brand === payload.project.name).map(record => ({ ...record, mainProjectId: payload.project.id })) : [];
        const currentRecords = store.records().filter(record => record.mainProjectId !== payload.project.id && record.brand !== payload.project.name);
        const mergedRecords = [...importedRecords, ...currentRecords];
        const restoredProject = { ...payload.project, scope: expectedScope, data: { ...payload.data, marketingStudioProjects: mergedRecords } };
        const next = current.filter(project => project.id !== restoredProject.id); next.unshift(restoredProject);
        const oldRecords = store.records();
        if (!store.writeJSON('marketingStudioProjects', mergedRecords)) throw new Error('Yedek bu cihazın depolama alanına sığmadı. Mevcut kayıtlar korunmuştur.');
        if (!store.writeJSON('marketingStudioMainProjects', next)) {
          store.writeJSON('marketingStudioProjects', oldRecords);
          throw new Error('Yedek bu cihazın depolama alanına sığmadı. Mevcut proje geri yüklendi.');
        }
        announce('Proje yedeği içe aktarıldı. Projeyi görüntüleyerek çalışmalarına devam edebilirsin.'); window.marketingStudioRefreshMainProjects?.(); window.marketingStudioRefreshProjects?.();
      } catch (error) { announce(error instanceof SyntaxError ? 'JSON yedeği okunamadı.' : (error.message || 'Yedek içe aktarılamadı.')); }
      finally { fileInput.value = ''; }
    });
  }
  if (recentGrid) {
    const latest = [...library.querySelectorAll('.project-real-card')].slice(0, 3);
    recentGrid.replaceChildren(...latest.map(source => {
      const card = source.cloneNode(true);
      card.classList.add('overview-recent-card');
      card.querySelector('.project-template-menu')?.remove();
      const details = card.querySelector('.project-template-details');
      const service = details?.querySelector('p');
      if (service) service.textContent = service.textContent.split(' · ')[0];
      const meta = details?.querySelector('div');
      const date = meta?.querySelector('time');
      if (meta && date) {
        meta.replaceChildren(Object.assign(document.createElement('span'), { textContent: 'Son düzenleme' }), date);
      }
      const title = details?.querySelector('h3');
      if (title) {
        const row = document.createElement('div'); row.className = 'overview-recent-title-row';
        const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗';
        title.before(row); row.append(title, arrow);
      }
      return card;
    }));
    if (recentEmpty) recentEmpty.hidden = latest.length > 0;
  }
})();
