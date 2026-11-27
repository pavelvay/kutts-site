(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const NEWS_KEY = 'kutts_news';
  const SCHEDULE_KEY = 'kutts_schedule';
  const MESSAGES_KEY = 'kutts_messages';
  const PROFILE_KEY = 'kutts_profile';

  const CATEGORY_LABELS = {
    students: 'Студентам',
    wins: 'Достижения',
    events: 'События',
  };

  const DEFAULT_NEWS = [
    {
      id: 'demo-1',
      title: 'Профилактический рейд в студенческом общежитии',
      category: 'students',
      date: '2026-11-19',
      text: '18 ноября в рамках Дня правовой помощи в общежитии прошёл профилактический рейд — говорили о правах, обязанностях и безопасности.',
      image: 'assets/kutts/news-raid.jpg',
    },
    {
      id: 'demo-2',
      title: 'Соревнования по настольному теннису',
      category: 'wins',
      date: '2026-11-19',
      text: 'Сборная команда девушек показала отличную игру и заняла почётное третье место. Гордимся нашими спортсменками и тренером!',
      image: 'assets/kutts/news-tennis.jpg',
    },
    {
      id: 'demo-3',
      title: 'Практика в действии: навыки стрельбы на полигоне',
      category: 'students',
      date: '2026-11-18',
      text: '17 ноября в рамках сетевого взаимодействия с БПОО студенты отработали навыки стрельбы на «Криминалистическом полигоне».',
      image: 'assets/kutts/news-practice.jpg',
    },
  ];

  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  };

  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) { /* ignore */ }
  };

  const toast = (message) => {
    let el = $('#admin-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'admin-toast';
      el.className = 'admin-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  };

  let news = read(NEWS_KEY, null);
  if (!Array.isArray(news)) {
    news = DEFAULT_NEWS.slice();
    write(NEWS_KEY, news);
  }
  const ScheduleStore = window.KuttsSchedule || null;
  let schedule = ScheduleStore
    ? ScheduleStore.load()
    : { bells: [], weeks: [], archive: '', updated: '' };
  let messages = read(MESSAGES_KEY, []);

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const fmtDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const fmtDateTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'long' })
      + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  /* ---------- вкладки ---------- */
  const PANELS = {
    overview: { title: 'Обзор', sub: 'Сводка по сайту и быстрые действия' },
    news: { title: 'Новости', sub: 'Публикации для главной страницы' },
    schedule: { title: 'Расписание', sub: 'Пять разделов: звонки, корпуса, профобучение и архив' },
    messages: { title: 'Сообщения', sub: 'Обращения с формы «Написать нам»' },
    profile: { title: 'Профиль', sub: 'Данные администратора и настройки' },
    pages: { title: 'Страницы сайта', sub: 'Новые страницы и их содержимое' },
  };

  const pageTitle = $('#page-title');
  const pageSub = $('#page-sub');

  const setTab = (name) => {
    const exists = $$('.admin-nav button').some((b) => b.dataset.tab === name)
      || $$('.admin-tab').some((p) => p.dataset.panel === name);
    if (!exists) {
      const first = $('.admin-nav button');
      name = first ? first.dataset.tab : '';
    }
    document.body.dataset.tab = name;
    $$('.admin-nav button').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === name));
    $$('.admin-tab').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === name));
    if (PANELS[name]) {
      pageTitle.textContent = PANELS[name].title;
      pageSub.textContent = PANELS[name].sub;
    }
    if (name === 'profile') fillProfile();
  };

  $$('.admin-nav button').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $$('[data-tab-jump]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tabJump)));

  /* ---------- новости ---------- */
  const newsTable = $('#news-table');
  const overviewNews = $('#overview-news');

  const newsRow = (item, withActions = true) => `
    <tr>
      <td><b>${esc(item.title)}</b><div class="field__hint">${esc(item.text || '').slice(0, 70)}…</div></td>
      <td><span class="badge">${esc(CATEGORY_LABELS[item.category] || 'Новости')}</span></td>
      <td>${esc(fmtDate(item.date))}</td>
      ${withActions ? `<td><div class="row-actions">
        <button class="btn-icon" type="button" data-edit="${esc(item.id)}" aria-label="Редактировать">
          <svg class="icon" aria-hidden="true"><use href="#a-edit"/></svg>
        </button>
        <button class="btn-icon btn-icon--danger" type="button" data-del="${esc(item.id)}" aria-label="Удалить">
          <svg class="icon" aria-hidden="true"><use href="#a-trash"/></svg>
        </button>
      </div></td>` : '<td><span class="badge badge--gray">На сайте</span></td>'}
    </tr>`;

  const renderNews = () => {
    const sorted = news.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (newsTable) {
      newsTable.innerHTML = sorted.length
        ? sorted.map((item) => newsRow(item)).join('')
        : '<tr><td colspan="4"><div class="empty"><b>Пока нет новостей</b>Добавьте первую публикацию — она появится на главной.</div></td></tr>';
    }
    if (overviewNews) {
      overviewNews.innerHTML = sorted.slice(0, 3).map((item) => newsRow(item, false)).join('');
    }
    const stat = $('#stat-news');
    if (stat) stat.textContent = String(news.length);
  };

  const modal = $('#news-modal');
  const newsForm = $('#news-form');
  const modalTitle = $('#news-modal-title');

  const openModal = (item = null) => {
    if (!modal || !newsForm) return;
    newsForm.reset();
    newsForm.elements.id.value = item ? item.id : '';
    if (item) {
      newsForm.elements.title.value = item.title || '';
      newsForm.elements.category.value = item.category || 'events';
      newsForm.elements.date.value = item.date || '';
      newsForm.elements.text.value = item.text || '';
      newsForm.elements.image.value = item.image || '';
      modalTitle.textContent = 'Редактировать новость';
    } else {
      newsForm.elements.date.value = new Date().toISOString().slice(0, 10);
      modalTitle.textContent = 'Новая новость';
    }
    modal.classList.add('is-open');
    setTimeout(() => newsForm.elements.title.focus(), 150);
  };

  const closeModal = () => modal?.classList.remove('is-open');

  $$('[data-add-news]').forEach((b) => b.addEventListener('click', () => openModal()));
  $$('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  newsForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!newsForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(newsForm).entries());
    const id = data.id || String(Date.now());
    const item = {
      id,
      title: data.title.trim(),
      category: data.category,
      date: data.date,
      text: data.text.trim(),
      image: (data.image || '').trim(),
    };
    const index = news.findIndex((n) => n.id === id);
    if (index >= 0) news[index] = item;
    else news.unshift(item);
    write(NEWS_KEY, news);
    renderNews();
    closeModal();
    if (index < 0) setTab('news');
  });

  newsTable?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      const item = news.find((n) => n.id === editBtn.dataset.edit);
      if (item) openModal(item);
      return;
    }
    const delBtn = e.target.closest('[data-del]');
    if (delBtn && confirm('Удалить эту новость с главной страницы?')) {
      news = news.filter((n) => n.id !== delBtn.dataset.del);
      write(NEWS_KEY, news);
      renderNews();
    }
  });

  /* ---------- расписание ---------- */
  const schedEditor = $('#sched-editor');
  const schedTabs = $$('[data-sched]');
  let activeSched = 'bells';

  const fmtMonth = (key) => {
    const months = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
      'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
    const [year, month] = String(key || '').split('-');
    const name = months[Number(month) - 1];
    if (!name) return 'Без месяца';
    return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
  };

  const sectionMeta = (id) => (ScheduleStore ? ScheduleStore.section(id) : null);

  const saveSchedule = () => {
    schedule.updated = new Date().toISOString().slice(0, 10);
    const ok = ScheduleStore ? ScheduleStore.save(schedule) : false;
    if (!ok) toast('Не хватило места в браузере — загрузите файл поменьше или укажите ссылку');
    renderSchedule();
  };

  const fileButton = (kind, index, hasFile) => `
    <label class="upload">
      <svg class="icon" aria-hidden="true"><use href="#a-upload"/></svg>
      <span>${hasFile ? 'Заменить' : 'Загрузить PDF'}</span>
      <input type="file" accept="application/pdf,.pdf" data-upload="${kind}"${index !== undefined ? ` data-index="${index}"` : ''} hidden>
    </label>`;

  const bellsPane = () => `
    <form class="sched-edit" id="bells-form">
      <p class="panel__note">Три файла со звонками — как на официальной странице расписания. Можно загрузить PDF с компьютера или указать ссылку.</p>
      <div class="sched-edit__rows">
        ${(schedule.bells || []).map((bell, i) => `
          <div class="sched-edit__row">
            <span class="sched-edit__day">${esc(bell.title || 'День')}</span>
            <div class="sched-edit__file">
              <input class="input" name="bell-${i}" value="${esc(bell.file || '')}" placeholder="https://… .pdf" aria-label="Ссылка на файл: ${esc(bell.title || 'день')}">
              <input type="hidden" name="bellname-${i}" value="${esc(bell.fileName || '')}">
              ${fileButton('bell', i, !!bell.file)}
              ${bell.file ? `<a class="btn-icon" href="${esc(bell.file)}"${String(bell.file).startsWith('data:') ? ` download="${esc(bell.fileName || 'zvonki.pdf')}"` : ' target="_blank" rel="noopener"'} aria-label="Открыть файл">
                <svg class="icon" aria-hidden="true"><use href="#a-open"/></svg></a>` : ''}
            </div>
          </div>`).join('')}
      </div>
      <div class="form-actions">
        <button class="btn btn--primary btn--sm" type="submit">Сохранить звонки</button>
      </div>
    </form>`;

  const weeksPane = (sectionId) => {
    const section = sectionMeta(sectionId);
    if (!section) return '';
    const multi = section.divisions.length > 1;
    const monthField = `<div class="field">
        <label for="sw-month">Месяц</label>
        <input class="input" id="sw-month" name="month" type="month" required value="${new Date().toISOString().slice(0, 7)}">
      </div>`;

    const select = multi
      ? `<div class="field">
           <label for="sw-division">Отделение</label>
           <select class="input" id="sw-division" name="division">
             ${section.divisions.map((d) => `<option value="${esc(d.id)}">${esc(d.title)}</option>`).join('')}
           </select>
         </div>`
      : `<input type="hidden" name="division" value="${esc(section.divisions[0] ? section.divisions[0].id : '')}">`;

    const weeks = (schedule.weeks || []).filter((w) => w.section === sectionId);
    const months = ScheduleStore ? ScheduleStore.monthsOf(weeks) : [];

    const rows = months.length ? months.map(([month, list]) => `
      <tr class="sched-month"><td colspan="4">${esc(fmtMonth(month))}</td></tr>
      ${list.map((w) => `
        <tr>
          <td>${esc(w.label || '—')}</td>
          <td>${section.divisions.length > 1 ? `<span class="badge badge--gray">${esc((section.divisions.find((d) => d.id === w.division) || {}).short || '—')}</span>` : '<span class="badge badge--gray">Все группы</span>'}</td>
          <td>${w.file ? `<a class="mini-btn" href="${esc(w.file)}"${String(w.file).startsWith('data:') ? ` download="${esc(w.fileName || 'raspisanie.pdf')}"` : ' target="_blank" rel="noopener"'}>${String(w.file).startsWith('data:') ? 'Скачать' : 'Открыть'}</a>` : '—'}</td>
          <td><div class="row-actions">
            <button class="btn-icon btn-icon--danger" type="button" data-del-week="${esc(w.id)}" aria-label="Удалить неделю">
              <svg class="icon" aria-hidden="true"><use href="#a-trash"/></svg>
            </button>
          </div></td>
        </tr>`).join('')}`).join('')
      : '<tr><td colspan="4"><div class="empty"><b>Недель пока нет</b>Добавьте первую запись — она появится на странице расписания.</div></td></tr>';

    return `
      <form class="form-grid sched-add" data-week-form="${esc(sectionId)}">
        ${multi ? `<div class="row2">${select}${monthField}</div>` : `${select}${monthField}`}
        <div class="row2">
          <div class="field">
            <label for="sw-label">Период</label>
            <input class="input" id="sw-label" name="label" required placeholder="с 23 по 28 ноября">
          </div>
          <div class="field">
            <label for="sw-file">Файл или ссылка</label>
            <input class="input" id="sw-file" name="file" placeholder="https://… .pdf">
            <div class="upload-row">
              ${fileButton('week')}
              <span class="upload__name" id="sw-file-name">Файл не выбран</span>
              <input type="hidden" name="fileName" value="">
            </div>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn--primary btn--sm" type="submit">Добавить неделю</button>
        </div>
      </form>

      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Период</th><th>Отделение</th><th>Файл</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  };

  const archivePane = () => `
    <form class="form-grid" id="archive-form">
      <div class="field">
        <label for="sw-archive">Ссылка на архив расписания</label>
        <input class="input" id="sw-archive" name="archive" value="${esc(schedule.archive || '')}" placeholder="https://kutts.ru/studentam/raspisanie-ariv/">
        <span class="field__hint">Куда ведёт кнопка «Открыть архив» на странице расписания.</span>
      </div>
      <div class="form-actions">
        <button class="btn btn--primary btn--sm" type="submit">Сохранить ссылку</button>
      </div>
    </form>`;

  const renderSchedule = () => {
    const stat = $('#stat-schedule');
    if (stat) stat.textContent = String((schedule.weeks || []).length);

    if (schedEditor) {
      if (activeSched === 'bells') schedEditor.innerHTML = bellsPane();
      else if (activeSched === 'archive') schedEditor.innerHTML = archivePane();
      else schedEditor.innerHTML = weeksPane(activeSched);
    }
    schedTabs.forEach((b) => {
      const on = b.dataset.sched === activeSched;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  };

  schedTabs.forEach((btn) => btn.addEventListener('click', () => {
    activeSched = btn.dataset.sched;
    renderSchedule();
  }));

  schedEditor?.addEventListener('change', (e) => {
    const input = e.target.closest('input[type="file"]');
    if (!input) return;
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast('Файл больше 1,5 МБ — укажите ссылку');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (input.dataset.upload === 'bell') {
        const i = input.dataset.index;
        const text = schedEditor.querySelector(`input[name="bell-${i}"]`);
        const name = schedEditor.querySelector(`input[name="bellname-${i}"]`);
        if (text) text.value = url;
        if (name) name.value = file.name;
      } else {
        const text = $('#sw-file');
        const name = schedEditor.querySelector('input[name="fileName"]');
        const label = $('#sw-file-name');
        if (text) text.value = url;
        if (name) name.value = file.name;
        if (label) label.textContent = file.name;
      }
      toast('Файл загружен — не забудьте сохранить');
    };
    reader.readAsDataURL(file);
  });

  schedEditor?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;

    if (form.id === 'bells-form') {
      const data = new FormData(form);
      schedule.bells = (schedule.bells || []).map((bell, i) => {
        const file = String(data.get(`bell-${i}`) || '').trim();
        return {
          ...bell,
          file,
          fileName: file.startsWith('data:') ? String(data.get(`bellname-${i}`) || '').trim() : '',
        };
      });
      saveSchedule();
      toast('Звонки сохранены');
      return;
    }

    if (form.id === 'archive-form') {
      const data = new FormData(form);
      schedule.archive = String(data.get('archive') || '').trim();
      saveSchedule();
      toast('Ссылка на архив сохранена');
      return;
    }

    const sectionId = form.dataset.weekForm;
    if (sectionId) {
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      schedule.weeks = schedule.weeks || [];
      schedule.weeks.unshift({
        id: `w${Date.now()}`,
        section: sectionId,
        division: String(data.get('division') || ''),
        month: String(data.get('month') || ''),
        label: String(data.get('label') || '').trim(),
        file: String(data.get('file') || '').trim(),
        fileName: String(data.get('file') || '').startsWith('data:')
          ? String(data.get('fileName') || '').trim()
          : '',
      });
      saveSchedule();
      toast('Неделя добавлена');
    }
  });

  schedEditor?.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-week]');
    if (!del) return;
    if (!confirm('Удалить эту неделю из расписания?')) return;
    schedule.weeks = (schedule.weeks || []).filter((w) => w.id !== del.dataset.delWeek);
    saveSchedule();
  });

  /* ---------- сообщения ---------- */
  const messagesList = $('#messages-list');
  const messagesBadge = $('#messages-badge');
  const messagesSummary = $('#messages-summary');

  const renderMessages = () => {
    const unread = messages.filter((m) => !m.read).length;
    if (messagesBadge) messagesBadge.textContent = String(unread);
    if (messagesSummary) messagesSummary.textContent = `${unread} новых из ${messages.length}`;
    const stat = $('#stat-messages');
    if (stat) stat.textContent = String(unread);

    if (!messagesList) return;
    messagesList.innerHTML = messages.length
      ? messages.map((m) => `
        <article class="message-item ${m.read ? '' : 'is-unread'}">
          <span class="message-item__avatar">${esc((m.name || '?').trim().charAt(0).toUpperCase())}</span>
          <div>
            <div class="message-item__top">
              <b>${esc(m.name || 'Без имени')}</b>
              <span class="badge badge--gray">${esc(m.topic || 'Другое')}</span>
              <time datetime="${esc(m.date)}">${esc(fmtDateTime(m.date))}</time>
            </div>
            <p>${esc(m.text || '')}</p>
            <a class="message-item__mail" href="mailto:${esc(m.email || '')}">${esc(m.email || '')}</a>
          </div>
          <div class="row-actions">
            ${m.read ? '' : `<button class="btn btn--sm btn--outline" type="button" data-read="${esc(m.id)}">Прочитано</button>`}
          </div>
        </article>`).join('')
      : '<div class="empty"><b>Сообщений пока нет</b>Отправьте тестовое обращение через форму «Написать нам».</div>';
  };

  messagesList?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-read]');
    if (!btn) return;
    messages = messages.map((m) => (String(m.id) === btn.dataset.read ? { ...m, read: true } : m));
    write(MESSAGES_KEY, messages);
    renderMessages();
  });

  /* ---------- профиль ---------- */
  const profileForm = $('#profile-form');

  const fillProfile = () => {
    if (!profileForm) return;
    const saved = read(PROFILE_KEY, null);
    if (!saved) return;
    if (saved.name) profileForm.elements.name.value = saved.name;
    if (saved.role) profileForm.elements.role.value = saved.role;
    if (saved.email) profileForm.elements.email.value = saved.email;
  };

  profileForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!profileForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(profileForm).entries());
    write(PROFILE_KEY, data);
    const btn = profileForm.querySelector('button[type="submit"]');
    if (btn) {
      const old = btn.textContent;
      btn.textContent = 'Сохранено';
      setTimeout(() => { btn.textContent = old; }, 1400);
    }
  });

  $('#reset-demo')?.addEventListener('click', () => {
    if (!confirm('Сбросить все демо-данные: новости, расписание и сообщения?')) return;
    [NEWS_KEY, SCHEDULE_KEY, MESSAGES_KEY, PROFILE_KEY].forEach((k) => localStorage.removeItem(k));
    news = DEFAULT_NEWS.slice();
    schedule = ScheduleStore ? ScheduleStore.defaults() : { bells: [], weeks: [], archive: '', updated: '' };
    messages = [];
    write(NEWS_KEY, news);
    if (ScheduleStore) ScheduleStore.save(schedule);
    write(MESSAGES_KEY, messages);
    renderNews();
    renderSchedule();
    renderMessages();
    fillProfile();
    setTab('overview');
  });

  /* ---------- старт ---------- */
  renderNews();
  renderSchedule();
  renderMessages();
  fillProfile();
})();
