/* Публичный вывод страницы, собранной в админке: page.html?p=адрес */
(() => {
  const P = window.KuttsPages;
  const root = document.getElementById('page-root');
  if (!P || !root) return;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const safeUrl = (url) => {
    const value = String(url || '').trim();
    if (!value) return '';
    if (/^(https?:\/\/|mailto:|tel:|\/|#|[a-z0-9_-]+\.html)/i.test(value)) return value;
    return '';
  };

  const formatDate = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })} ${date.getFullYear()}`;
  };

  const slug = new URLSearchParams(window.location.search).get('p') || '';
  const page = slug ? P.findBySlug(slug) : null;

  const crumbs = document.getElementById('crumb-current');

  if (!page) {
    if (crumbs) crumbs.textContent = 'Страница не найдена';
    document.title = 'Страница не найдена — КУТТС';
    root.innerHTML = `
      <h1>Страница не найдена</h1>
      <p class="article__lead">Возможно, адрес изменился или страница удалена.</p>
      <p><a class="btn btn--primary btn--sm" href="index.html">На главную</a></p>`;
    return;
  }

  document.title = `${page.title} — КУТТС`;
  if (crumbs) crumbs.textContent = page.title;

  const renderBlock = (block) => {
    const text = String(block.text || '').trim();
    if (!text) return '';

    if (block.type === 'h2') return `<h2>${esc(text)}</h2>`;
    if (block.type === 'h3') return `<h3>${esc(text)}</h3>`;
    if (block.type === 'text') {
      return text.split(/\n{2,}/).map((part) => `<p>${esc(part).replace(/\n/g, '<br>')}</p>`).join('');
    }
    if (block.type === 'list') {
      const items = text.split('\n').map((line) => line.trim()).filter(Boolean);
      return `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
    }
    if (block.type === 'button') {
      const url = safeUrl(block.url);
      if (!url) return '';
      const external = /^https?:\/\//i.test(url);
      return `<p class="article__action">
        <a class="btn btn--primary" href="${esc(url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>
      </p>`;
    }
    return '';
  };

  root.innerHTML = `
    <h1>${esc(page.title)}</h1>
    ${page.description ? `<p class="article__lead">${esc(page.description)}</p>` : ''}
    ${(page.blocks || []).map(renderBlock).join('')}
    ${page.updated ? `<p class="article__date">Обновлено ${formatDate(page.updated)}</p>` : ''}`;
})();
