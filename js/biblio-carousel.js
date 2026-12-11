/* Карусель QR-кодов профессий на странице «Библиотека» */
(() => {
  const root = document.querySelector('[data-bib-carousel]');
  if (!root) return;
  const track = root.querySelector('.bib-carousel__track');
  const prev = root.querySelector('.bib-carousel__nav--prev');
  const next = root.querySelector('.bib-carousel__nav--next');
  if (!track || !prev || !next) return;

  const step = () => {
    const slide = track.querySelector('.bib-slide');
    if (!slide) return 300;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 16);
    return slide.getBoundingClientRect().width + (isNaN(gap) ? 16 : gap);
  };

  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
})();
