(() => {
  const section = document.querySelector('#studio-discovery');
  if (!section) return;
  const reveal = () => {
    if (section.classList.contains('is-visible')) return;
    section.classList.add('is-visible');
    const stages = [...section.querySelectorAll('.discovery-stage')];
    stages.forEach((stage, index) => {
      window.setTimeout(() => {
        stage.classList.add('stage-lit');
        section.style.setProperty('--journey-progress', `${(index / (stages.length - 1)) * 100}%`);
      }, 420 + index * 680);
    });
  };
  if (!('IntersectionObserver' in window)) {
    reveal();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      reveal();
      observer.disconnect();
    }
  }, { threshold: 0.16 });
  observer.observe(section);
})();
