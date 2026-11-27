/* Публичная страница расписания: рендер из localStorage (демо-данные по умолчанию). */
(() => {
  const S = window.KuttsSchedule;
  if (!S) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const safeUrl = (url) => {
    const value = String(url || '').trim();
    if (!value) return '';
    if (/^(https?:\/\/|\/|assets\/|data:application\/pdf)/i.test(value)) return value;
    return '';
  };

  // блок-кнопка недели: как на основном сайте — прямоугольник с подписью
  const docIcon = '<svg class="icon doc-btn__icon" aria-hidden="true"><use href="#i-file"></use></svg>';

  const weekBlock = (label, file, fileName) => {
    const url = safeUrl(file);
    const text = esc(label || 'Учебная неделя');
    if (!url) {
      return `<span class="doc-btn is-disabled">${docIcon}<b>${text}</b></span>`;
    }
    const attrs = url.startsWith('data:')
      ? ` href="${esc(url)}" download="${esc(fileName || 'raspisanie.pdf')}"`
      : ` href="${esc(url)}" target="_blank" rel="noopener"`;
    return `<a class="doc-btn"${attrs} title="${esc(fileName || 'Скачать PDF')}">${docIcon}<b>${text}</b></a>`;
  };

  const plural = (n, one, few, many) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} ${one}`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ${few}`;
    return `${n} ${many}`;
  };

  const cap = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);

  const prettyDate = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const day = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    return `${day} ${d.getFullYear()}`;
  };

  const data = S.load();

  /* ---------- звонки ---------- */
  const bellList = $('#bell-list');
  if (bellList) {
    const bells = Array.isArray(data.bells) ? data.bells : [];
    bellList.innerHTML = bells.length
      ? bells.map((bell) => weekBlock(bell.title || 'День недели', bell.file, bell.fileName)).join('')
      : '<p class="sched__empty">Расписание звонков пока не опубликовано.</p>';
  }

  /* ---------- недели по корпусам и отделениям ---------- */
  const renderDivision = (sectionId, division) => {
    const weeks = (data.weeks || []).filter((w) => w.section === sectionId && w.division === division.id);
    const months = S.monthsOf(weeks);

    const body = months.length
      ? months.map(([month, list]) => `
        <div class="month">
          <h4>${esc(cap(S.monthName(month)))}</h4>
          <div class="doc-grid">${list.map((w) => weekBlock(w.label, w.file, w.fileName)).join('')}</div>
        </div>`).join('')
      : '<p class="sched__empty">Расписание на этот период ещё не опубликовано.</p>';

    return `
      <div class="division">
        ${division.title ? `<h3>${esc(division.title)}</h3>` : ''}
        ${body}
      </div>`;
  };

  $$('[data-section]').forEach((box) => {
    const sectionId = box.dataset.section;
    const section = S.section(sectionId);
    if (!section) return;
    if (!section.divisions.length) {
      box.innerHTML = renderDivision(sectionId, { id: '', title: '' });
      return;
    }
    box.innerHTML = section.divisions
      .map((division) => renderDivision(sectionId, division))
      .join('');
  });

  /* ---------- архив и дата обновления ---------- */
  const archiveLink = $('#archive-link');
  const archive = safeUrl(data.archive);
  if (archiveLink) {
    if (archive) {
      archiveLink.href = archive;
    } else {
      archiveLink.removeAttribute('href');
      archiveLink.classList.add('is-disabled');
      archiveLink.textContent = 'Архив пока не подключён';
    }
  }

  const updated = $('#sched-updated');
  if (updated) updated.textContent = prettyDate(data.updated) || '—';

})();
