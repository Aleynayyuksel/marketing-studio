/* Browser-local persistence and unified brand-project helpers. No server or account sync. */
(() => {
  'use strict';
  if (window.marketingStudioProjectStore) return;

  const logicalKey = key => String(key);
  const appKey = key => String(key).startsWith('marketingStudio') || String(key).startsWith('msProjectBackup:');
  const physicalKey = key => String(key);
  const priorGet = Storage.prototype.getItem;
  const priorSet = Storage.prototype.setItem;
  const priorRemove = Storage.prototype.removeItem;
  const nativeGet = window.marketingStudioNativeStorage?.get || priorGet;
  const nativeSet = window.marketingStudioNativeStorage?.set || priorSet;
  const nativeRemove = window.marketingStudioNativeStorage?.remove || priorRemove;
  let warningTimer;
  window.marketingStudioPersistenceFailed = false;

  const announceStorageIssue = () => {
    window.dispatchEvent(new CustomEvent('marketing-studio-storage-warning'));
    let toast = document.querySelector('#persistent-storage-warning');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'persistent-storage-warning';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      Object.assign(toast.style, { position: 'fixed', zIndex: '9999', right: '20px', bottom: '20px', maxWidth: 'min(390px,calc(100vw - 32px))', padding: '13px 16px', border: '1px solid rgba(204,246,99,.65)', borderRadius: '13px', background: '#0B0F2A', color: '#fff', boxShadow: '0 14px 36px rgba(11,15,42,.22)', font: '500 13px/1.45 Inter,sans-serif' });
      document.body.append(toast);
    }
    toast.textContent = 'Cihaz depolama alanı yetersiz. Çalışmanızı JSON olarak dışa aktarın; büyük görselleri küçültüp yeniden ekleyin.';
    clearTimeout(warningTimer);
    warningTimer = setTimeout(() => toast?.remove(), 6500);
  };

  // Preserve the active tab's value as the current copy. If local data conflicts,
  // archive the old copy before mirroring the active value.
  const sessionKeys = [];
  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index);
    if (key && appKey(key) && !key.startsWith('marketingStudioDemo:')) sessionKeys.push(key);
  }
  for (const key of sessionKeys) {
    const current = nativeGet.call(sessionStorage, key);
    const persisted = nativeGet.call(localStorage, key);
    if (persisted === null) {
      try { nativeSet.call(localStorage, key, current); } catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); }
    } else if (persisted !== current) {
      const archiveKey = `msProjectBackup:conflict:${Date.now()}:${encodeURIComponent(key)}`;
      try {
        nativeSet.call(localStorage, archiveKey, persisted);
        nativeSet.call(localStorage, key, current);
      } catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); }
    }
  }
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || !appKey(key) || key.startsWith('msProjectBackup:conflict:')) continue;
    if (key.startsWith('marketingStudioDemo:')) continue;
    if (nativeGet.call(sessionStorage, key) !== null) continue;
    try { nativeSet.call(sessionStorage, key, nativeGet.call(localStorage, key)); } catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); }
  }

  Storage.prototype.setItem = function(key, value) {
    priorSet.call(this, key, value);
    if (this !== sessionStorage || !appKey(key)) return;
    try { nativeSet.call(localStorage, physicalKey(key), String(value)); }
    catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); }
  };
  Storage.prototype.getItem = function(key) {
    const value = priorGet.call(this, key);
    if (this !== sessionStorage || value !== null || !appKey(key)) return value;
    const persisted = nativeGet.call(localStorage, physicalKey(key));
    if (persisted === null) return null;
    try { priorSet.call(this, key, persisted); } catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); }
    return persisted;
  };
  Storage.prototype.removeItem = function(key) {
    priorRemove.call(this, key);
    if (this !== sessionStorage || !appKey(key)) return;
    try { nativeRemove.call(localStorage, physicalKey(key)); } catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); }
  };

  const serviceConfigs = [
    { stage: 1, name: 'Marka Stratejisi', file: 'service-01-brand-strategy.html', key: 'marketingStudioStrategy' },
    { stage: 2, name: 'Performans Pazarlaması', file: 'performance-marketing.html', key: 'marketingStudioPerformance' },
    { stage: 3, name: 'Sosyal Medya Yönetimi', file: 'social-media-management.html', key: 'marketingStudioSocial' },
    { stage: 4, name: 'SEO, SEM & GEO', file: 'seo-sem-geo.html', key: 'marketingStudioSearchService' },
    { stage: 5, name: 'Kreatif & İçerik', file: 'creative-content.html', key: 'marketingStudioCreative' },
    { stage: 6, name: 'Yapay Zekâ Pazarlaması', file: 'ai-marketing.html', key: 'marketingStudioAIMarketing' },
    { stage: 7, name: 'Veri & Pazarlama Analitiği', file: 'data-analytics.html', key: 'marketingStudioAnalytics' },
    { stage: 8, name: 'CRM & E-posta Pazarlaması', file: 'crm-email-marketing.html', key: 'marketingStudioCRMEmail' },
    { stage: 9, name: 'Büyüme Pazarlaması', file: 'growth-marketing.html', key: 'marketingStudioGrowthMarketing' },
    { stage: 10, name: 'Web & Dijital Deneyim', file: 'web-experience.html', key: 'marketingStudioWebExperience' }
  ];
  const readJSON = (key, fallback = null) => {
    try { const value = JSON.parse(sessionStorage.getItem(logicalKey(key)) || 'null'); return value ?? fallback; }
    catch { return fallback; }
  };
  const writeJSON = (key, value) => {
    window.marketingStudioPersistenceFailed = false;
    try { sessionStorage.setItem(logicalKey(key), JSON.stringify(value)); return !window.marketingStudioPersistenceFailed; }
    catch { window.marketingStudioPersistenceFailed = true; announceStorageIssue(); return false; }
  };
  const slug = value => encodeURIComponent(String(value || '').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, '-'));
  const progressFor = () => {
    const data = readJSON('marketingStudioJourneyProgress', { completed: [] }) || { completed: [] };
    return { completed: [...new Set((data.completed || []).filter(n => Number.isInteger(n) && n >= 1 && n <= 10))].sort((a, b) => a - b), updatedAt: data.updatedAt || '' };
  };
  const records = () => {
    const value = readJSON('marketingStudioProjects', []);
    return Array.isArray(value) ? value : [];
  };
  const mainProjects = () => {
    const value = readJSON('marketingStudioMainProjects', []);
    return Array.isArray(value) ? value : [];
  };
  const snapshotKeys = ['marketingStudioBrand', ...serviceConfigs.map(item => item.key), 'marketingStudioJourneyProgress', 'marketingStudioJourneySkippedSteps'];
  const activeSnapshot = () => {
    const data = {};
    snapshotKeys.forEach(key => { const value = readJSON(key); if (value !== null) data[key] = value; });
    return data;
  };
  const ensureMainProject = (brand, options = {}) => {
    const name = String(brand?.brandName || '').trim();
    if (!name) return null;
    const projects = mainProjects();
    const id = brand.projectId || `brand:${slug(name)}`;
    const index = projects.findIndex(project => project.id === id);
    const prior = index >= 0 ? projects[index] : null;
    const work = records();
    const associated = work.map(record => {
      const sameBrand = String(record.brand || '').trim().toLocaleLowerCase('tr-TR') === name.toLocaleLowerCase('tr-TR');
      return sameBrand || record.mainProjectId === id ? { ...record, mainProjectId: id } : record;
    });
    if (associated.some((record, i) => record !== work[i]) && !writeJSON('marketingStudioProjects', associated)) return null;
    const creativeMedia = readJSON('marketingStudioCreative', {})?.media || {};
    const project = {
      id,
      name,
      brand: { ...brand, projectId: id },
      scope: 'personal',
      createdAt: prior?.createdAt || options.createdAt || new Date().toISOString(),
      updatedAt: options.updatedAt || (options.touch === false ? prior?.updatedAt : new Date().toISOString()) || new Date().toISOString(),
      workspaceIds: associated.filter(record => record.mainProjectId === id).map(record => record.id),
      progress: progressFor(),
      coverImage: brand.logo || creativeMedia.logo || creativeMedia.product || creativeMedia.design || prior?.coverImage || '',
      data: options.capture === false && prior?.data ? prior.data : activeSnapshot()
    };
    if (index >= 0) projects[index] = { ...prior, ...project };
    else projects.unshift(project);
    if (!writeJSON('marketingStudioMainProjects', projects)) return null;
    return project;
  };
  const refreshMainProject = (id, brandOverride) => {
    const existing = mainProjects().find(project => project.id === id);
    if (!existing) return null;
    const brand = brandOverride || readJSON('marketingStudioBrand', existing.brand) || existing.brand;
    return ensureMainProject({ ...brand, projectId: id }, { createdAt: existing.createdAt });
  };
  const switchBrandProject = brand => {
    const current = readJSON('marketingStudioBrand', {}) || {};
    if (current.projectId) refreshMainProject(current.projectId, current);
    const name = String(brand?.brandName || '').trim();
    if (!name) return null;
    const wantedId = brand.projectId || `brand:${slug(name)}`;
    const target = mainProjects().find(project => project.id === wantedId);
    if (current.projectId !== wantedId) {
      for (const key of serviceConfigs.map(item => item.key)) {
        if (target?.data && Object.prototype.hasOwnProperty.call(target.data, key)) writeJSON(key, target.data[key]);
        else sessionStorage.removeItem(logicalKey(key));
      }
      for (const key of ['marketingStudioJourneyProgress', 'marketingStudioJourneySkippedSteps']) {
        if (target?.data && Object.prototype.hasOwnProperty.call(target.data, key)) writeJSON(key, target.data[key]);
        else sessionStorage.removeItem(logicalKey(key));
      }
    }
    const definitionKeys = ['brandName', 'sector', 'foundingYear', 'headquarters', 'businessModel', 'targetMarket', 'website', 'productsServices', 'story', 'projectGoal'];
    const base = target?.brand || (current.projectId === wantedId ? current : {});
    const submitted = Object.fromEntries(definitionKeys.filter(key => Object.prototype.hasOwnProperty.call(brand, key)).map(key => [key, brand[key]]));
    const next = { ...base, ...submitted, projectId: wantedId };
    writeJSON('marketingStudioBrand', next);
    return ensureMainProject(next, { createdAt: target?.createdAt });
  };
  const captureProject = project => {
    const activeBrand = readJSON('marketingStudioBrand', {}) || {};
    const data = activeBrand.projectId === project.id ? activeSnapshot() : { ...(project.data || {}) };
    data.marketingStudioProjects = records().filter(record => record.mainProjectId === project.id || record.brand === project.name);
    const refreshed = ensureMainProject({ ...(project.brand || readJSON('marketingStudioBrand', {})), projectId: project.id }, { createdAt: project.createdAt, updatedAt: project.updatedAt, touch: false }) || project;
    const { data: _projectSnapshot, ...metadata } = refreshed;
    return {
      format: 'marketing-studio-project', version: 1, exportedAt: new Date().toISOString(), scope: 'personal',
      project: metadata, data
    };
  };
  const restoreProjectForRoute = () => {
    const requested = new URLSearchParams(location.search).get('project');
    if (!requested) return;
    const work = records().find(record => record.id === requested);
    if (!work?.mainProjectId) return;
    const project = mainProjects().find(item => item.id === work.mainProjectId);
    if (!project?.data) return;
    for (const [key, value] of Object.entries(project.data)) {
      if (key === 'marketingStudioBrand' || serviceConfigs.some(item => item.key === key) || key === 'marketingStudioJourneyProgress' || key === 'marketingStudioJourneySkippedSteps') writeJSON(key, value);
    }
  };
  restoreProjectForRoute();
  window.marketingStudioProjectStore = {
    demo: false, serviceConfigs, readJSON, writeJSON, records, mainProjects, ensureMainProject, refreshMainProject, switchBrandProject, captureProject, progressFor
  };
})();
