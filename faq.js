/* V00.3 — accessible FAQ search and single-open accordion. */
(() => {
  const root = document.querySelector('#faq-view');
  if (!root) return;
  const search = root.querySelector('[data-faq-search]');
  const clear = root.querySelector('[data-faq-clear]');
  const clearEmpty = root.querySelector('[data-faq-no-results-clear]');
  const noResults = root.querySelector('[data-faq-no-results]');
  const count = root.querySelector('[data-faq-count]');
  const items = [...root.querySelectorAll('.faq-item')];
  const fold = value => String(value || '').toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ').trim();

  const render = () => {
    const query = fold(search?.value);
    const visible = [];
    items.forEach(item => {
      const match = !query || fold(item.textContent).includes(query);
      item.hidden = !match;
      if (match) visible.push(item);
    });
    if (clear) clear.hidden = !query;
    if (noResults) noResults.hidden = visible.length > 0;
    if (count) count.textContent = query ? String(visible.length) + ' sonuç' : String(items.length) + ' soru';
    if (visible.length && !visible.some(item => item.open)) {
      items.forEach(item => { item.open = false; });
      visible[0].open = true;
    }
  };

  items.forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    items.forEach(other => { if (other !== item) other.open = false; });
  }));
  search?.addEventListener('input', render);
  const clearSearch = () => {
    if (search) search.value = '';
    render();
    search?.focus();
  };
  clear?.addEventListener('click', clearSearch);
  clearEmpty?.addEventListener('click', clearSearch);
  search?.addEventListener('keydown', event => {
    if (event.key === 'Escape' && search.value) clearSearch();
  });
  render();
})();
