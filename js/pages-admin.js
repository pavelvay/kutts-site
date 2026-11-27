/* Конструктор страниц в админке: список страниц и редактор блоков. */
(() => {
  const P = window.KuttsPages;
  const mount = document.getElementById('pages-editor');
  if (!P || !mount) return;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const fmtDate = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  let pages = P.load();
  let draft = null;

  const toast = (message) => {
    let el = document.getElementById('admin-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'admin-toast';
      el.className = 'admin-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  };

  const syncStats = () => {
    const stat = document.getElementById('stat-pages');
    if (stat) stat.textContent = String(pages.length);
  };

  /* ---------- список ---------- */
  const renderList = () => {
    syncStats();
    const rows = pages.length
      ? pages.map((page) => `
        <tr>
          <td>
            <b>${esc(page.title)}</b>
            ${page.description ? `<div class="field__hint">${esc(page.description).slice(0, 80)}…</div>` : ''}
          </td>
          <td><code class="page-slug">${esc(page.slug)}</code></td>
          <td>${esc(fmtDate(page.updated))}</td>
          <td>
            <div class="row-actions">
              <a class="mini-btn" href="page.html?p=${encodeURIComponent(page.slug)}" target="_blank" rel="noopener">Открыть</a>
              <button class="btn-icon" type="button" data-edit-page="${esc(page.id)}" aria-label="Изменить">
                <svg class="icon" aria-hidden="true"><use href="#a-edit"/></svg>
              </button>
              <button class="btn-icon btn-icon--danger" type="button" data-del-page="${esc(page.id)}" aria-label="Удалить">
                <svg class="icon" aria-hidden="true"><use href="#a-trash"/></svg>
              </button>
            </div>
          </td>
        </tr>`).join('')
      : '<tr><td colspan="4"><div class="empty"><b>Страниц пока нет</b>Создайте первую — она появится на сайте по адресу page.html?p=адрес</div></td></tr>';

    mount.innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <div>
            <h2>Страницы сайта</h2>
            <p>Дополнительные разделы: правила, документы, информация для студентов</p>
          </div>
          <button class="btn btn--primary btn--sm" type="button" id="page-new">
            <svg class="icon" aria-hidden="true"><use href="#a-plus"/></svg>
            Создать страницу
          </button>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Название</th><th>Адрес</th><th>Обновлено</th><th></th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <p class="panel__note">Страница собирается из блоков: заголовки, текст, список и кнопка-ссылка. Адрес страницы — латиницей, например «pravila-priema».</p>
      </div>`;
  };

  /* ---------- редактор ---------- */
  const blockFields = (block, index) => {
    const textValue = esc(block.text || '');
    const common = `data-index="${index}"`;
    if (block.type === 'h2' || block.type === 'h3') {
      return `<input class="input" data-field="text" ${common} value="${textValue}" placeholder="Текст заголовка">`;
    }
    if (block.type === 'text') {
      return `<textarea class="input" data-field="text" ${common} rows="3" placeholder="Абзац текста">${textValue}</textarea>`;
    }
    if (block.type === 'list') {
      return `<textarea class="input" data-field="text" ${common} rows="4" placeholder="Каждый пункт с новой строки">${textValue}</textarea>`;
    }
    return `<div class="block__button">
        <input class="input" data-field="text" ${common} value="${textValue}" placeholder="Надпись на кнопке">
        <input class="input" data-field="url" ${common} value="${esc(block.url || '')}" placeholder="https://… или index.html">
      </div>`;
  };

  const renderBlocks = () => {
    const box = document.getElementById('blocks');
    if (!box || !draft) return;
    box.innerHTML = draft.blocks.length
      ? draft.blocks.map((block, index) => `
        <div class="block">
          <span class="block__type">${esc(P.typeTitle(block.type))}</span>
          <div class="block__body">${blockFields(block, index)}</div>
          <div class="block__actions">
            <button class="btn-icon" type="button" data-move="${index}" data-dir="-1" aria-label="Выше" ${index === 0 ? 'disabled' : ''}>
              <svg class="icon" aria-hidden="true"><use href="#a-up"/></svg>
            </button>
            <button class="btn-icon" type="button" data-move="${index}" data-dir="1" aria-label="Ниже" ${index === draft.blocks.length - 1 ? 'disabled' : ''}>
              <svg class="icon" aria-hidden="true"><use href="#a-down"/></svg>
            </button>
            <button class="btn-icon btn-icon--danger" type="button" data-del-block="${index}" aria-label="Удалить блок">
              <svg class="icon" aria-hidden="true"><use href="#a-trash"/></svg>
            </button>
          </div>
        </div>`).join('')
      : '<p class="sched__empty">Блоков нет. Добавьте заголовок и текст — страница будет читаемой.</p>';
  };

  const renderEditor = () => {
    const page = draft;
    mount.innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <div>
            <h2>${page.id && pages.some((p) => p.id === page.id) ? 'Редактирование страницы' : 'Новая страница'}</h2>
            <p>Заголовки, текст, списки и кнопки-ссылки</p>
          </div>
          <a class="mini-btn" id="page-open" href="page.html?p=${encodeURIComponent(page.slug || '')}" target="_blank" rel="noopener">Открыть на сайте</a>
        </div>

        <form class="form-grid" id="page-form">
          <div class="row2">
            <div class="field">
              <label for="pg-title">Название</label>
              <input class="input" id="pg-title" name="title" required maxlength="90" value="${esc(page.title || '')}" placeholder="Например: Правила приёма">
            </div>
            <div class="field">
              <label for="pg-slug">Адрес страницы</label>
              <input class="input" id="pg-slug" name="slug" required maxlength="60" value="${esc(page.slug || '')}" placeholder="pravila-priema">
              <span class="field__hint">Только латиница, цифры и дефис: page.html?p=pravila-priema</span>
            </div>
          </div>

          <div class="field">
            <label for="pg-desc">Короткое описание</label>
            <textarea class="input" id="pg-desc" name="description" rows="2" maxlength="220" placeholder="Одно-два предложения под заголовком">${esc(page.description || '')}</textarea>
          </div>

          <div class="blocks">
            <div class="blocks__head">
              <b>Содержимое страницы</b>
              <span class="field__hint">Блоки выводятся сверху вниз</span>
            </div>
            <div id="blocks"></div>
            <div class="blocks__add">
              ${P.TYPES.map((t) => `<button class="btn btn--sm btn--outline" type="button" data-add-block="${t.id}">+ ${esc(t.title)}</button>`).join('')}
            </div>
          </div>

          <div class="form-actions">
            <button class="btn btn--primary btn--sm" type="submit">Сохранить страницу</button>
            <button class="btn btn--sm btn--outline" type="button" id="page-cancel">Отмена</button>
          </div>
        </form>
      </div>`;

    renderBlocks();
  };

  /* ---------- действия ---------- */
  mount.addEventListener('click', (event) => {
    const target = event.target;

    if (target.closest('#page-new')) {
      draft = { id: '', slug: '', title: '', description: '', blocks: [{ type: 'h2', text: '' }, { type: 'text', text: '' }] };
      renderEditor();
      document.getElementById('pg-title')?.focus();
      return;
    }

    const editBtn = target.closest('[data-edit-page]');
    if (editBtn) {
      const page = pages.find((p) => p.id === editBtn.dataset.editPage);
      if (page) {
        draft = JSON.parse(JSON.stringify(page));
        renderEditor();
      }
      return;
    }

    const delBtn = target.closest('[data-del-page]');
    if (delBtn && confirm('Удалить страницу с сайта?')) {
      pages = pages.filter((p) => p.id !== delBtn.dataset.delPage);
      P.save(pages);
      renderList();
      toast('Страница удалена');
      return;
    }

    if (target.closest('#page-cancel')) {
      draft = null;
      renderList();
      return;
    }

    const addBtn = target.closest('[data-add-block]');
    if (addBtn && draft) {
      draft.blocks.push({ type: addBtn.dataset.addBlock, text: '', url: '' });
      renderBlocks();
      return;
    }

    const moveBtn = target.closest('[data-move]');
    if (moveBtn && draft) {
      const index = Number(moveBtn.dataset.move);
      const dir = Number(moveBtn.dataset.dir);
      const to = index + dir;
      if (to >= 0 && to < draft.blocks.length) {
        const [item] = draft.blocks.splice(index, 1);
        draft.blocks.splice(to, 0, item);
        renderBlocks();
      }
      return;
    }

    const delBlock = target.closest('[data-del-block]');
    if (delBlock && draft) {
      draft.blocks.splice(Number(delBlock.dataset.delBlock), 1);
      renderBlocks();
    }
  });

  mount.addEventListener('input', (event) => {
    const field = event.target.closest('[data-field]');
    if (!field || !draft) return;
    const index = Number(field.dataset.index);
    const block = draft.blocks[index];
    if (!block) return;
    block[field.dataset.field] = field.value;
  });

  mount.addEventListener('submit', (event) => {
    if (event.target.id !== 'page-form' || !draft) return;
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    let slug = String(data.get('slug') || '').trim().toLowerCase();
    if (!slug) slug = P.slugify(title);

    if (pages.some((p) => p.slug === slug && p.id !== draft.id)) {
      toast('Такой адрес уже занят — укажите другой');
      return;
    }

    const page = {
      id: draft.id || `p${Date.now()}`,
      slug,
      title,
      description: String(data.get('description') || '').trim(),
      blocks: draft.blocks.filter((block) => String(block.text || '').trim()),
      updated: new Date().toISOString().slice(0, 10),
    };

    const index = pages.findIndex((p) => p.id === page.id);
    if (index >= 0) pages[index] = page;
    else pages.unshift(page);

    if (!P.save(pages)) {
      toast('Не хватило места в браузере');
      return;
    }
    draft = null;
    renderList();
    toast('Страница сохранена');
  });

  /* авто-адрес из названия, пока его не правили вручную */
  mount.addEventListener('input', (event) => {
    if (event.target.id !== 'pg-title') return;
    const slugField = document.getElementById('pg-slug');
    if (!slugField || slugField.dataset.touched === '1') return;
    slugField.value = P.slugify(event.target.value);
  });
  mount.addEventListener('input', (event) => {
    if (event.target.id !== 'pg-slug') return;
    event.target.dataset.touched = '1';
    const link = document.getElementById('page-open');
    if (link) link.href = `page.html?p=${encodeURIComponent(event.target.value.trim())}`;
  });

  renderList();
})();
