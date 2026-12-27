/* V00.2.5 — safe project-card actions on the session-only registry */
(() => {
  const root = document.querySelector('#projects-view');
  if (!root) return;
  const registryKey = 'marketingStudioProjects';
  const folderKey = 'marketingStudioProjectCollections';
  const icons = {
    open: '<path d="M14 3h7v7M21 3l-11 11"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    rename: '<path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z"/><path d="m13.8 6.7 3.5 3.5"/>',
    duplicate: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    move: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-10Z"/>',
    delete: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>'
  };
  const readRecords = () => { try { const value = JSON.parse(sessionStorage.getItem(registryKey) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } };
  const writeRecords = records => { try { sessionStorage.setItem(registryKey, JSON.stringify(records)); return true; } catch { return false; } };
  let openMenu = null;
  const closeMenu = () => {
    if (!openMenu) return;
    openMenu.button.setAttribute('aria-expanded', 'false');
    openMenu.panel.remove(); openMenu = null;
  };
  const notify = message => {
    let toast = document.querySelector('#project-action-feedback');
    if (!toast) {
      toast = document.createElement('div'); toast.id = 'project-action-feedback'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
      Object.assign(toast.style, { position: 'fixed', zIndex: '220', right: '24px', bottom: '24px', maxWidth: 'min(360px,calc(100vw - 32px))', padding: '12px 16px', border: '1px solid rgba(204,246,99,.5)', borderRadius: '12px', background: '#0B0F2A', color: '#fff', boxShadow: '0 12px 32px rgba(11,15,42,.2)', font: '500 13px/1.4 Inter,sans-serif' });
      document.body.append(toast);
    }
    toast.textContent = message; clearTimeout(toast._hideTimer); toast._hideTimer = setTimeout(() => toast.remove(), 3000);
  };
  const findRecord = id => readRecords().find(record => record.id === id);
  const item = (action, label, options = {}) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = `project-action-item${options.danger ? ' is-danger' : ''}`; button.dataset.projectAction = action;
    if (options.disabled) { button.disabled = true; button.title = options.reason || ''; button.setAttribute('aria-label', `${label}. ${options.reason || 'Şu anda kullanılamıyor.'}`); }
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('aria-hidden', 'true'); icon.innerHTML = icons[action];
    const text = document.createElement('span'); text.textContent = label; button.append(icon, text);
    if (options.suffix) { const suffix = document.createElement('small'); suffix.textContent = options.suffix; button.append(suffix); }
    return button;
  };
  const buildMenu = (card, button) => {
    const panel = document.createElement('div'); panel.className = 'project-actions-menu'; panel.setAttribute('role', 'menu'); panel.setAttribute('aria-label', 'Proje işlemleri');
    const folders = (() => { try { const value = JSON.parse(sessionStorage.getItem(folderKey) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } })();
    panel.append(item('open', 'Aç ve Düzenle'), item('rename', 'Yeniden Adlandır'), item('duplicate', 'Çoğalt', { disabled: true, reason: 'Alt çalışma alanları tek kayıtla eşleşiyor; bağımsız kopya desteklenmiyor.', suffix: 'Coming Soon' }), item('move', 'Klasöre Taşı', folders.length === 0 ? { disabled: true, reason: 'Önce bir klasör oluşturun.' } : {}));
    const separator = document.createElement('div'); separator.className = 'project-actions-separator'; separator.setAttribute('role', 'separator'); panel.append(separator);
    panel.append(item('delete', 'Sil', { disabled: true, danger: true, reason: 'Mevcut kayıt modeli proje kartı ile hizmet taslağını ayrı silmeyi desteklemiyor.', suffix: 'Coming Soon' }));
    document.body.append(panel);
    const rect = button.getBoundingClientRect();
    const width = Math.min(252, window.innerWidth - 24);
    panel.style.width = `${width}px`;
    const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
    const estimatedHeight = 254;
    const top = rect.bottom + estimatedHeight < window.innerHeight ? rect.bottom + 7 : Math.max(12, rect.top - estimatedHeight - 7);
    panel.style.left = `${left}px`; panel.style.top = `${top}px`;
    button.setAttribute('aria-expanded', 'true'); openMenu = { panel, button, card };
    panel.addEventListener('click', event => {
      const actionButton = event.target.closest('[data-project-action]');
      if (!actionButton || actionButton.disabled) return;
      const action = actionButton.dataset.projectAction;
      const id = card.dataset.projectId;
      if (action === 'open') {
        const link = card.querySelector('.project-template-open'); closeMenu(); location.href = link.href; return;
      }
      if (action === 'rename') { closeMenu(); showRename(card); }
      if (action === 'move') { closeMenu(); showMove(card); }
    });
  };
  const showMove = card => {
    const id = card.dataset.projectId; const record = findRecord(id); if (!record) return;
    let folders = []; try { const value = JSON.parse(sessionStorage.getItem(folderKey) || '[]'); folders = Array.isArray(value) ? value : []; } catch {}
    if (!folders.length) return;
    const escape = value => String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const choices = `<label class="project-move-choice"><input type="radio" name="folderChoice" value="outside" ${record.folderId ? '' : 'checked'}><span>Klasör dışında</span></label>${folders.map(folder => `<label class="project-move-choice"><input type="radio" name="folderChoice" value="${escape(folder.id)}" ${record.folderId === folder.id ? 'checked' : ''}><span>${escape(folder.name)}</span></label>`).join('')}`;
    const dialog = document.createElement('dialog'); dialog.className = 'project-action-dialog project-move-dialog';
    dialog.innerHTML = `<form method="dialog" class="project-action-dialog-card"><p class="project-action-eyebrow">PROJEYİ TAŞI</p><h2>Klasöre taşı</h2><p class="project-move-project-name"></p><div class="project-move-choices">${choices}</div><div class="project-action-dialog-buttons"><button type="button" data-dialog-cancel>Vazgeç</button><button type="submit" class="is-primary">Taşı</button></div></form>`;
    dialog.querySelector('.project-move-project-name').textContent = record.title;
    document.body.append(dialog); dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.querySelector('[data-dialog-cancel]').addEventListener('click', () => dialog.close());
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault(); const selected = dialog.querySelector('input[name="folderChoice"]:checked')?.value || 'outside';
      const records = readRecords(); const index = records.findIndex(entry => entry.id === id); if (index < 0) return;
      const next = { ...records[index] }; if (selected === 'outside') delete next.folderId; else next.folderId = selected;
      records[index] = next; if (!writeRecords(records)) return;
      card.dataset.projectFolder = selected === 'outside' ? '' : selected; dialog.close(); notify('Proje klasöre taşındı.');
      window.dispatchEvent(new Event('marketing-studio-collections-change')); window.marketingStudioRefreshProjects?.();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true }); dialog.showModal();
  };
  const showRename = card => {
    const id = card.dataset.projectId;
    const record = findRecord(id);
    if (!record) return;
    const dialog = document.createElement('dialog'); dialog.className = 'project-action-dialog';
    dialog.innerHTML = '<form method="dialog" class="project-action-dialog-card"><p class="project-action-eyebrow">PROJE AYARLARI</p><h2>Projeyi yeniden adlandır</h2><label>Proje adı<input name="projectName" type="text" maxlength="72" required autocomplete="off"></label><div class="project-action-dialog-buttons"><button type="button" data-dialog-cancel>Vazgeç</button><button type="submit" class="is-primary">Kaydet</button></div></form>';
    const input = dialog.querySelector('input'); input.value = record.title || ''; input.addEventListener('input', () => input.setCustomValidity('')); document.body.append(dialog);
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.querySelector('[data-dialog-cancel]').addEventListener('click', () => dialog.close());
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault(); const title = input.value.trim();
      if (!title) { input.setCustomValidity('Proje adı boş bırakılamaz.'); input.reportValidity(); return; }
      input.setCustomValidity('');
      const records = readRecords(); const index = records.findIndex(entry => entry.id === id); if (index < 0) { dialog.close(); return; }
      records[index] = { ...records[index], title };
      if (!writeRecords(records)) return;
      card.querySelector('.project-template-details h3').textContent = title;
      const link = card.querySelector('.project-template-open'); link.setAttribute('aria-label', `${title} çalışmasını aç`);
      const trigger = card.querySelector('.project-template-menu'); trigger.setAttribute('aria-label', `${title} proje işlemleri`);
      const dynamic = card.querySelector('.template-ad-window>b,.template-search-ad>b,.template-creative-art>span,.template-prompt-sheet>b,.template-email>b,.template-web-screen>b'); if (dynamic) dynamic.textContent = title;
      dialog.close(); notify('Proje adı güncellendi.');
      root.querySelector('.projects-search input')?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true }); dialog.showModal(); input.focus(); input.select();
  };

  root.addEventListener('click', event => {
    const button = event.target.closest('.project-template-menu');
    if (!button) return;
    event.preventDefault(); event.stopPropagation();
    if (openMenu?.button === button) { closeMenu(); return; }
    closeMenu(); const card = button.closest('.project-real-card'); if (card) buildMenu(card, button);
  });
  document.addEventListener('click', event => { if (openMenu && !openMenu.panel.contains(event.target) && !openMenu.button.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', closeMenu); window.addEventListener('scroll', closeMenu, true);
})();
