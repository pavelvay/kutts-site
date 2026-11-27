/* Кнопка «наверх» — подключается на каждой странице сайта. */
(() => {
  if (document.querySelector('.to-top')) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'to-top';
  button.setAttribute('aria-label', 'Наверх страницы');
  button.title = 'Наверх';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>';
  button.hidden = true;
  document.body.appendChild(button);

  const update = () => {
    button.hidden = window.scrollY < 400;
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  button.addEventListener('click', () => {
    window.scrollTo(0, 0);
    update();
  });
})();
