/* V00.5 — local help shortcuts only; no chat or message storage. */
(() => {
  const panel = document.querySelector('#support-panel');
  if (!panel) return;
  const triggers = [...document.querySelectorAll('[data-support-open]')];
  const closeButton = panel.querySelector('.support-close');
  let returnFocus = null;
  let closeTimer = 0;

  const setOpen = open => {
    clearTimeout(closeTimer);
    triggers.forEach(trigger => trigger.setAttribute('aria-expanded', String(open)));
    if (open) {
      panel.hidden = false;
      panel.classList.remove('is-closing');
      requestAnimationFrame(() => {
        if (!panel.hidden && triggers.some(trigger => trigger.getAttribute('aria-expanded') === 'true')) {
          panel.classList.add('is-open');
        }
      });
      const active = document.activeElement;
      returnFocus = active?.closest?.('#mobile-menu-sheet')
        ? document.querySelector('#mobile-menu-toggle')
        : active;
      const menu = document.querySelector('#mobile-menu-sheet');
      if (menu) menu.hidden = true;
      requestAnimationFrame(() => closeButton?.focus());
    } else {
      panel.classList.remove('is-open');
      panel.classList.add('is-closing');
      closeTimer = setTimeout(() => {
        panel.hidden = true;
        panel.classList.remove('is-closing');
      }, 230);
      returnFocus?.focus?.();
    }
  };
  triggers.forEach(trigger => trigger.addEventListener('click', () => setOpen(panel.hidden)));
  closeButton?.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  const goTo = view => {
    document.querySelector(`.studio-dock [data-view="${view}"]`)?.click();
    setOpen(false);
  };
  panel.querySelectorAll('[data-support-topic]').forEach(button => {
    button.addEventListener('click', () => {
      const topic = button.dataset.supportTopic;
      if (topic === 'platform') {
        goTo('faq');
        return;
      }
      if (topic === 'projects') {
        goTo('faq');
        const target = document.querySelector('#faq-storage-question');
        if (target) {
          document.querySelectorAll('#faq-view .faq-item').forEach(item => { item.open = item === target; });
          requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        }
        return;
      }
      goTo('contact');
      if (topic === 'technical') {
        const select = document.querySelector('#contact-view select[name="contactTopic"]');
        if (select) select.value = 'Teknik destek';
      }
    });
  });
  if (new URLSearchParams(location.search).get('support') === '1') setOpen(true);
})();
