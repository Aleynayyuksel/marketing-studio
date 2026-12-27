/* V00.2.6 — user-created collections stored separately from service drafts */
(() => {
  const root = document.querySelector('#projects-view');
  const grid = root?.querySelector('[data-collection-grid]');
  if (!root || !grid) return;
  const folderKey = 'marketingStudioProjectCollections';
  const projectKey = 'marketingStudioProjects';
  const empty = root.querySelector('[data-collections-empty]');
  const breadcrumbName = root.querySelector('[data-folder-current]');
  const collectionTitle = root.querySelector('#projects-folders-title');
  let openMenu = null;
  const read = key => { try { const value = JSON.parse(sessionStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } };
  const write = (key, value) => { try { sessionStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const clean = value => String(value || '').trim().replace(/\s+/g, ' ');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const fold = value => clean(value).toLocaleLowerCase('tr-TR').replaceAll('ı', 'i');
  const notify = message => {
    let toast = document.querySelector('#project-action-feedback');
    if (!toast) { toast = document.createElement('div'); toast.id = 'project-action-feedback'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); Object.assign(toast.style, { position: 'fixed', zIndex: '260', right: '24px', bottom: '24px', maxWidth: 'min(360px,calc(100vw - 32px))', padding: '12px 16px', border: '1px solid rgba(204,246,99,.5)', borderRadius: '12px', background: '#0B0F2A', color: '#fff', boxShadow: '0 12px 32px rgba(11,15,42,.2)', font: '500 13px/1.4 Inter,sans-serif' }); document.body.append(toast); }
    toast.textContent = message; clearTimeout(toast._hideTimer); toast._hideTimer = setTimeout(() => toast.remove(), 3000);
  };
  const closeMenu = () => { if (!openMenu) return; openMenu.button.setAttribute('aria-expanded', 'false'); openMenu.panel.remove(); openMenu = null; };
  const projectCategory = record => {
    if (record.stage === 1) return record.workspace === 'identity' ? 'design' : 'strategy';
    if (record.stage === 2) return record.workspace === 'analysis' ? 'reports' : 'ads';
    if (record.stage === 3) return 'social';
    if (record.stage === 4) return record.workspace === 'sem' ? 'ads' : 'reports';
    if (record.stage === 5) return record.workspace === 'ideas' ? 'design' : 'design';
    if (record.stage === 6) return record.workspace === 'memory' ? 'strategy' : 'design';
    if (record.stage === 7) return 'reports';
    if (record.stage === 8) return record.workspace === 'email' ? 'email' : 'strategy';
    if (record.stage === 9) return 'ads';
    return 'design';
  };
  const artType = records => {
    if (!records.length) return 'general';
    const types = [...new Set(records.map(projectCategory))];
    if (types.length !== 1) return 'general';
    return ({ strategy: 'strategy', ads: 'ads', social: 'social', design: 'design', email: 'email', reports: 'reports' })[types[0]] || 'general';
  };
  const artMarkup = type => `<div class="collection-art collection-art-${type}" aria-hidden="true"><i class="collection-art-sheet sheet-a"></i><i class="collection-art-sheet sheet-b"></i><i class="collection-art-sheet sheet-c"></i><b class="collection-art-object"></b><span class="collection-art-detail"></span></div>`;
  const addMenuItem = (panel, action, label, icon, danger = false) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = `collection-action-item${danger ? ' is-danger' : ''}`; button.dataset.collectionAction = action;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = icon;
    const text = document.createElement('span'); text.textContent = label; button.append(svg, text); panel.append(button); return button;
  };
  const positionMenu = (panel, button) => {
    const rect = button.getBoundingClientRect();
    panel.style.width = `${Math.min(220, innerWidth - 24)}px`;
    panel.style.left = `${Math.max(12, Math.min(rect.right - 220, innerWidth - 232))}px`;
    panel.style.top = `${rect.bottom + 170 < innerHeight ? rect.bottom + 7 : Math.max(12, rect.top - 177)}px`;
  };
  const makeDialog = (title, body, buttons) => {
    const dialog = document.createElement('dialog'); dialog.className = 'project-action-dialog collection-dialog';
    dialog.innerHTML = `<form method="dialog" class="project-action-dialog-card"><p class="project-action-eyebrow">YARATICI KOLEKSİYON</p><h2>${title}</h2>${body}<div class="project-action-dialog-buttons">${buttons}</div></form>`;
    document.body.append(dialog); dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }); dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.querySelector('[data-collection-cancel]')?.addEventListener('click', () => dialog.close());
    return dialog;
  };
  const render = () => {
    const folders = read(folderKey); const projects = read(projectKey);
    if (collectionTitle) collectionTitle.textContent = folders.length ? 'Yaratıcı Koleksiyonlar' : 'Klasörler';
    grid.replaceChildren();
    if (empty) empty.hidden = folders.length > 0;
    grid.hidden = folders.length === 0;
    folders.forEach(folder => {
      const attached = projects.filter(project => project.folderId === folder.id);
      const card = document.createElement('article'); card.className = 'project-collection-card'; card.dataset.folderId = folder.id;
      const open = document.createElement('button'); open.type = 'button'; open.className = 'project-collection-open'; open.setAttribute('aria-label', `${folder.name} koleksiyonunu aç`); open.innerHTML = `${artMarkup(artType(attached))}<span class="project-collection-caption"><strong></strong><small></small></span>`;
      open.querySelector('strong').textContent = folder.name; open.querySelector('small').textContent = `${attached.length} çalışma`;
      open.addEventListener('click', () => {
        window.marketingStudioFilterProjectFolder?.(folder.id, folder.name);
        root.querySelector('.projects-library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      const menu = document.createElement('button'); menu.type = 'button'; menu.className = 'project-collection-menu-trigger'; menu.setAttribute('aria-label', `${folder.name} koleksiyon işlemleri`); menu.setAttribute('aria-haspopup', 'menu'); menu.setAttribute('aria-expanded', 'false'); menu.innerHTML = '<span></span><span></span><span></span>';
      menu.addEventListener('click', event => {
        event.preventDefault(); event.stopPropagation();
        if (openMenu?.button === menu) { closeMenu(); return; }
        closeMenu();
        const panel = document.createElement('div'); panel.className = 'collection-actions-menu'; panel.setAttribute('role', 'menu');
        addMenuItem(panel, 'open', 'Aç', '<path d="M14 3h7v7M21 3l-11 11"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>');
        addMenuItem(panel, 'rename', 'Yeniden Adlandır', '<path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z"/><path d="m13.8 6.7 3.5 3.5"/>');
        const divider = document.createElement('div'); divider.className = 'project-actions-separator'; panel.append(divider);
        addMenuItem(panel, 'delete', 'Klasörü Sil', '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>', true);
        document.body.append(panel); positionMenu(panel, menu); menu.setAttribute('aria-expanded', 'true'); openMenu = { panel, button: menu };
        panel.addEventListener('click', event => {
          const chosen = event.target.closest('[data-collection-action]'); if (!chosen) return;
          closeMenu();
          if (chosen.dataset.collectionAction === 'open') { window.marketingStudioFilterProjectFolder?.(folder.id, folder.name); root.querySelector('.projects-library')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (chosen.dataset.collectionAction === 'rename') renameFolder(folder);
          if (chosen.dataset.collectionAction === 'delete') deleteFolder(folder);
        });
      });
      card.append(open, menu); grid.append(card);
    });
  };
  const openCreate = () => {
    const dialog = makeDialog('Yeni klasör oluştur', '<label>Klasör adı<input name="folderName" type="text" maxlength="60" required autocomplete="off"></label>', '<button type="button" data-collection-cancel>Vazgeç</button><button type="submit" class="is-primary">Klasör Oluştur</button>');
    const input = dialog.querySelector('input'); input.addEventListener('input', () => input.setCustomValidity('')); dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault(); const name = clean(input.value); if (!name) { input.setCustomValidity('Klasör adı boş bırakılamaz.'); input.reportValidity(); return; }
      if (read(folderKey).some(folder => fold(folder.name) === fold(name))) { input.setCustomValidity('Bu isimde bir klasör zaten var.'); input.reportValidity(); return; }
      input.setCustomValidity(''); const folders = read(folderKey); folders.push({ id: `collection-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, name, createdAt: new Date().toISOString() });
      if (!write(folderKey, folders)) return; dialog.close(); render(); notify('Klasör oluşturuldu.'); window.dispatchEvent(new Event('marketing-studio-collections-change'));
    }); dialog.showModal(); input.focus();
  };
  const renameFolder = folder => {
    const dialog = makeDialog('Klasörü yeniden adlandır', '<label>Klasör adı<input name="folderName" type="text" maxlength="60" required autocomplete="off"></label>', '<button type="button" data-collection-cancel>Vazgeç</button><button type="submit" class="is-primary">Kaydet</button>');
    const input = dialog.querySelector('input'); input.value = folder.name; input.addEventListener('input', () => input.setCustomValidity('')); dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault(); const name = clean(input.value); const folders = read(folderKey);
      if (!name) { input.setCustomValidity('Klasör adı boş bırakılamaz.'); input.reportValidity(); return; }
      if (folders.some(item => item.id !== folder.id && fold(item.name) === fold(name))) { input.setCustomValidity('Bu isimde bir klasör zaten var.'); input.reportValidity(); return; }
      const index = folders.findIndex(item => item.id === folder.id); if (index < 0) return;
      folders[index] = { ...folders[index], name }; if (!write(folderKey, folders)) return;
      dialog.close(); render(); if (breadcrumbName?.textContent === folder.name) breadcrumbName.textContent = name;
      notify('Klasör adı güncellendi.'); window.dispatchEvent(new Event('marketing-studio-collections-change'));
    }); dialog.showModal(); input.focus(); input.select();
  };
  const deleteFolder = folder => {
    const dialog = makeDialog('Klasörü silmek istiyor musunuz?', `<p class="collection-delete-copy">“${escapeHTML(folder.name)}” klasörü silinecek. İçindeki çalışmalarınız Projelerim alanında korunacak.</p>`, '<button type="button" data-collection-cancel>Vazgeç</button><button type="submit" class="is-danger">Klasörü Sil</button>');
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault(); const folders = read(folderKey).filter(item => item.id !== folder.id); const projects = read(projectKey).map(project => project.folderId === folder.id ? (({ folderId, ...rest }) => rest)(project) : project);
      if (!write(projectKey, projects) || !write(folderKey, folders)) return;
      dialog.close(); render(); if (breadcrumbName?.textContent === folder.name) window.marketingStudioFilterProjectFolder?.();
      notify('Klasör silindi.'); window.dispatchEvent(new Event('marketing-studio-collections-change'));
    }); dialog.showModal();
  };

  root.querySelector('[data-new-folder]')?.addEventListener('click', openCreate);
  document.addEventListener('click', event => { if (openMenu && !openMenu.panel.contains(event.target) && !openMenu.button.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', closeMenu); window.addEventListener('scroll', closeMenu, true);
  window.addEventListener('marketing-studio-collections-change', render);
  render();
  const prefsKey = 'marketingStudioProjectViewPrefs:personal';
  try { const prefs = JSON.parse(sessionStorage.getItem(prefsKey) || '{}'); const selected = read(folderKey).find(folder => folder.id === prefs.folderId); if (selected) window.marketingStudioFilterProjectFolder?.(selected.id, selected.name); } catch {}
})();
