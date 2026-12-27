/* V00.2.4 — filtering and presentation controls for the personal project library */
(() => {
  const root = document.querySelector('#projects-view');
  const grid = root?.querySelector('.projects-card-grid');
  if (!root || !grid) return;

  const params = new URLSearchParams(location.search);
  const prefKey = 'marketingStudioProjectViewPrefs:personal';
  const search = root.querySelector('.projects-search input');
  const sort = root.querySelector('.projects-sort select');
  const categoryButtons = [...root.querySelectorAll('[data-project-category]')];
  const viewButtons = [...root.querySelectorAll('[data-project-view]')];
  const empty = root.querySelector('.projects-empty-results');
  const noMatch = root.querySelector('.projects-no-match');
  const folderEmpty = root.querySelector('[data-folder-empty]');
  const breadcrumb = root.querySelector('[data-folder-breadcrumb]');
  const breadcrumbName = root.querySelector('[data-folder-current]');
  const libraryTitle = root.querySelector('#projects-library-title');
  const defaultLibraryTitle = libraryTitle?.textContent || 'Son çalışmalar';
  const clearButton = root.querySelector('[data-project-clear]');
  const emptyCreateLink = root.querySelector('.projects-empty-cta');
  const cards = [...grid.children];

  if (emptyCreateLink) {
    const destination = new URL(location.href);
    destination.searchParams.set('view', 'journey');
    emptyCreateLink.href = `${destination.pathname}${destination.search}${destination.hash}`;
  }

  const categories = {
    '1:dna-card': 'strategy', '1:market-card': 'strategy', '1:competitor-card': 'strategy',
    '1:audience-card': 'strategy', '1:swot-card': 'strategy', '1:positioning-card': 'strategy',
    '1:identity-card': 'design', '1:roadmap-card': 'strategy',
    '2:campaign': 'ads', '2:budget': 'ads', '2:analysis': 'reports',
    '3:content': 'content', '3:calendar': 'content', '3:research': 'reports', '3:community': 'content',
    '4:seo': 'reports', '4:sem': 'ads', '4:geo': 'reports',
    '5:identity': 'design', '5:design': 'design', '5:ideas': 'content',
    '6:prompts': 'content', '6:memory': 'strategy',
    '7:performance': 'reports', '7:channels': 'reports', '7:data': 'reports',
    '8:email': 'content', '8:strategy': 'strategy',
    '9:growth': 'ads', '10:web': 'design'
  };
  const fold = value => String(value ?? '').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const readPrefs = () => { try { return JSON.parse(sessionStorage.getItem(prefKey) || '{}') || {}; } catch { return {}; } };
  const prefs = readPrefs();
  let activeCategory = ['all', 'strategy', 'ads', 'content', 'design', 'reports'].includes(prefs.category) ? prefs.category : 'all';
  let activeView = prefs.view === 'list' ? 'list' : 'grid';
  let activeFolderId = typeof prefs.folderId === 'string' ? prefs.folderId : '';
  if (search) search.value = typeof prefs.query === 'string' ? prefs.query : '';
  if (sort) sort.value = ['recent', 'oldest', 'az', 'za'].includes(prefs.sort) ? prefs.sort : 'recent';

  const savePrefs = () => {
    try { sessionStorage.setItem(prefKey, JSON.stringify({ category: activeCategory, view: activeView, query: search?.value || '', sort: sort?.value || 'recent', folderId: activeFolderId })); } catch {}
  };
  const titleOf = card => card.querySelector('.project-template-details h3')?.textContent || '';
  const dateValue = card => {
    const raw = card.dataset.projectUpdated || card.querySelector('time')?.getAttribute('datetime') || '';
    const time = Date.parse(raw);
    return Number.isFinite(time) ? time : null;
  };
  const setView = view => {
    activeView = view;
    grid.classList.toggle('is-list-view', view === 'list');
    viewButtons.forEach(button => {
      const selected = button.dataset.projectView === view;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    savePrefs();
  };
  const render = () => {
    const query = fold(search?.value || '');
    const scoped = cards.filter(card => !activeFolderId || card.dataset.projectFolder === activeFolderId);
    const visible = scoped.filter(card => {
      const key = `${card.dataset.projectStage}:${card.dataset.projectWorkspace}`;
      card.dataset.projectCategory = categories[key] || 'reports';
      const categoryMatch = activeCategory === 'all' || card.dataset.projectCategory === activeCategory;
      const textMatch = !query || fold(`${titleOf(card)} ${card.textContent} ${card.dataset.projectWorkspace}`).includes(query);
      return categoryMatch && textMatch;
    });
    const direction = sort?.value || 'recent';
    visible.sort((a, b) => {
      if (direction === 'az' || direction === 'za') {
        const compared = titleOf(a).localeCompare(titleOf(b), 'tr', { sensitivity: 'base', numeric: true });
        return direction === 'za' ? -compared : compared;
      }
      const at = dateValue(a), bt = dateValue(b);
      if (at === null || bt === null) return at === bt ? 0 : at === null ? 1 : -1;
      return direction === 'oldest' ? at - bt : bt - at;
    });
    visible.forEach(card => grid.append(card));
    cards.filter(card => !visible.includes(card)).forEach(card => { card.hidden = true; });
    visible.forEach(card => { card.hidden = false; });
    const hasRecords = cards.length > 0;
    const hasScopedRecords = scoped.length > 0;
    const hasMatches = visible.length > 0;
    if (empty) empty.hidden = hasRecords || Boolean(activeFolderId);
    if (folderEmpty) folderEmpty.hidden = !activeFolderId || hasScopedRecords;
    if (noMatch) noMatch.hidden = !hasScopedRecords || hasMatches;
    grid.hidden = !hasMatches;
    categoryButtons.forEach(button => {
      const selected = button.dataset.projectCategory === activeCategory;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    grid.classList.add('projects-view-transition');
    savePrefs();
  };

  const setFolder = (folderId = '', folderName = '') => {
    activeFolderId = folderId || '';
    if (breadcrumb) breadcrumb.hidden = !activeFolderId;
    if (breadcrumbName) breadcrumbName.textContent = folderName;
    if (libraryTitle) libraryTitle.textContent = activeFolderId ? 'Koleksiyon Çalışmaları' : defaultLibraryTitle;
    render();
  };
  window.marketingStudioFilterProjectFolder = setFolder;
  window.marketingStudioRefreshProjects = render;
  root.querySelector('[data-folder-back]')?.addEventListener('click', () => setFolder());

  categoryButtons.forEach(button => button.addEventListener('click', () => {
    activeCategory = button.dataset.projectCategory || 'all'; render();
  }));
  viewButtons.forEach(button => button.addEventListener('click', () => { setView(button.dataset.projectView || 'grid'); render(); }));
  search?.addEventListener('input', render);
  sort?.addEventListener('change', render);
  clearButton?.addEventListener('click', () => {
    if (search) search.value = '';
    activeCategory = 'all';
    render();
    search?.focus();
  });

  setView(activeView);
  render();
})();
