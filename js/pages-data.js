/* Страницы сайта: хранилище блоков для конструктора в админке.
   Формат страницы:
   { id, slug, title, description, updated, blocks: [{ type, text, url }] }
   Типы блоков: h2, h3, text, list, button. */
(() => {
  const KEY = 'kutts_pages';

  const TYPES = [
    { id: 'h2', title: 'Заголовок' },
    { id: 'h3', title: 'Подзаголовок' },
    { id: 'text', title: 'Текст' },
    { id: 'list', title: 'Список' },
    { id: 'button', title: 'Кнопка-ссылка' },
  ];

  const typeTitle = (id) => (TYPES.find((t) => t.id === id) || {}).title || 'Блок';

  const slugify = (value) => String(value || '')
    .toLowerCase()
    .replace(/[а-яё]/g, (ch) => ({
      а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
      й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
      у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
      э: 'e', ю: 'yu', я: 'ya',
    }[ch] || ch))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  const load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  };

  const save = (list) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (err) {
      return false;
    }
  };

  const findBySlug = (slug) => load().find((page) => page.slug === slug) || null;

  window.KuttsPages = { KEY, TYPES, typeTitle, slugify, load, save, findBySlug };
})();
