/* Расписание: общие данные для публичной страницы и личного кабинета.
   Структура повторяет официальную страницу kutts.ru/studentam/raspisanie/:
   1) звонки, 2) корпус на Олега Кошевого, 21, 3) корпус на Октябрьской, 99,
   4) группы профессионального обучения, 5) архив. */
(() => {
  const KEY = 'kutts_schedule';

  const SECTIONS = [
    {
      id: 'bells',
      short: 'Звонки',
      title: 'Расписание звонков',
      address: '',
      divisions: [],
    },
    {
      id: 'k2',
      short: 'Кошевого, 21',
      title: 'Учебный корпус по улице Олега Кошевого, 21',
      address: 'ул. Олега Кошевого, 21',
      divisions: [
        { id: 'it', short: 'ИТ, экономика и сервис', title: 'Отделение информационных технологий, экономики и сервиса' },
      ],
    },
    {
      id: 'k1',
      short: 'Октябрьская, 99',
      title: 'Учебный корпус по улице Октябрьская, 99',
      address: 'ул. Октябрьская, 99',
      divisions: [
        { id: 'stroy', short: 'Строительство и ЖКХ', title: 'Отделение строительства и жилищно-коммунального хозяйства' },
        { id: 'tech', short: 'Техпрофессии и дизайн', title: 'Отделение технических профессий и специальностей, изобразительного искусства и дизайна' },
      ],
    },
    {
      id: 'pp',
      short: 'Профобучение',
      title: 'Группы профессионального обучения',
      address: '',
      divisions: [
        { id: 'pp1', short: 'Октябрьская, 99', title: 'Учебные занятия на корпусе по адресу Октябрьская, д. 99' },
        { id: 'pp2', short: 'Кошевого, 21', title: 'Учебные занятия на корпусе по адресу Олега Кошевого, д. 21' },
      ],
    },
    {
      id: 'archive',
      short: 'Архив',
      title: 'Архив расписания',
      address: '',
      divisions: [],
    },
  ];

  const PDF = 'https://kutts.ru/wp-content/uploads/';

  const DEFAULTS = {
    bells: [
      { id: 'b1', title: 'Понедельник', file: PDF + '2025/08/2025-09-01-1-Raspisanie-zvonkov-ponedelnik.pdf' },
      { id: 'b2', title: 'Вторник — Пятница', file: PDF + '2025/08/2025-09-01-2-Raspisanie-zvonkov-vtornik-pyatnitsa.pdf' },
      { id: 'b3', title: 'Суббота', file: PDF + '2025/08/2025-09-01-3-Raspisanie-zvonkov-subbota.pdf' },
    ],
    weeks: [
      { id: 'w1', section: 'k2', division: 'it', month: '2026-09', label: 'с 01 по 06 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w2', section: 'k2', division: 'it', month: '2026-09', label: 'с 07 по 12 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w3', section: 'k2', division: 'it', month: '2026-09', label: 'с 14 по 19 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w4', section: 'k2', division: 'it', month: '2026-09', label: 'с 21 по 26 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w5', section: 'k2', division: 'it', month: '2026-09', label: 'с 28 сентября по 03 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w6', section: 'k2', division: 'it', month: '2026-10', label: 'с 05 по 10 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w7', section: 'k2', division: 'it', month: '2026-10', label: 'с 12 по 17 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w8', section: 'k2', division: 'it', month: '2026-10', label: 'с 19 по 24 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w9', section: 'k2', division: 'it', month: '2026-10', label: 'с 26 по 31 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w10', section: 'k2', division: 'it', month: '2026-11', label: 'с 02 по 07 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w11', section: 'k2', division: 'it', month: '2026-11', label: 'с 09 по 14 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w12', section: 'k2', division: 'it', month: '2026-11', label: 'с 16 по 21 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w13', section: 'k2', division: 'it', month: '2026-11', label: 'с 23 по 28 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w14', section: 'k1', division: 'stroy', month: '2026-09', label: 'с 01 по 06 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w15', section: 'k1', division: 'stroy', month: '2026-09', label: 'с 07 по 12 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w16', section: 'k1', division: 'stroy', month: '2026-09', label: 'с 14 по 19 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w17', section: 'k1', division: 'stroy', month: '2026-09', label: 'с 21 по 26 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w18', section: 'k1', division: 'stroy', month: '2026-09', label: 'с 28 сентября по 03 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w19', section: 'k1', division: 'stroy', month: '2026-10', label: 'с 05 по 10 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w20', section: 'k1', division: 'stroy', month: '2026-10', label: 'с 12 по 17 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w21', section: 'k1', division: 'stroy', month: '2026-10', label: 'с 19 по 24 октября', file: 'https://kutts.ru/wp-content/uploads/2026/10/Raspisanie-na-1-korpus-na-19.10.2026-24.10.2026-4.pdf' },
      { id: 'w22', section: 'k1', division: 'stroy', month: '2026-10', label: 'с 26 по 31 октября', file: 'https://kutts.ru/wp-content/uploads/2026/10/Raspisanie-na-1-korpus-na-26.10.2026-31.10.2026-4.pdf' },
      { id: 'w23', section: 'k1', division: 'stroy', month: '2026-11', label: 'с 02 по 07 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w24', section: 'k1', division: 'stroy', month: '2026-11', label: 'с 09 по 14 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-na-1-korpus-na-09.11.2026-14.11.2026-2.pdf' },
      { id: 'w25', section: 'k1', division: 'stroy', month: '2026-11', label: 'с 16 по 21 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w26', section: 'k1', division: 'stroy', month: '2026-11', label: 'с 23 по 28 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-na-1-korpus-na-23.11.2026-28.11.2026-2.pdf' },
      { id: 'w27', section: 'k1', division: 'tech', month: '2026-09', label: 'с 01 по 06 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w28', section: 'k1', division: 'tech', month: '2026-09', label: 'с 07 по 12 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w29', section: 'k1', division: 'tech', month: '2026-09', label: 'с 14 по 19 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w30', section: 'k1', division: 'tech', month: '2026-09', label: 'с 21 по 26 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w31', section: 'k1', division: 'tech', month: '2026-09', label: 'с 28 сентября по 03 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w32', section: 'k1', division: 'tech', month: '2026-10', label: 'с 05 по 10 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w33', section: 'k1', division: 'tech', month: '2026-10', label: 'с 12 по 17 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w34', section: 'k1', division: 'tech', month: '2026-10', label: 'с 19 по 24 октября', file: 'https://kutts.ru/wp-content/uploads/2026/10/Raspisanie-na-3-krpus-na-19.10.2026-24.10.2026-2.pdf' },
      { id: 'w35', section: 'k1', division: 'tech', month: '2026-10', label: 'с 26 по 31 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w36', section: 'k1', division: 'tech', month: '2026-11', label: 'с 02 по 07 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w37', section: 'k1', division: 'tech', month: '2026-11', label: 'с 09 по 14 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-na-3-korpus-na-09.11.2026-14.11.2026-1.pdf' },
      { id: 'w38', section: 'k1', division: 'tech', month: '2026-11', label: 'с 16 по 21 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w39', section: 'k1', division: 'tech', month: '2026-11', label: 'с 23 по 28 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-na-3-korpus-na-23.11.2026-28.11.2026-2.pdf' },
      { id: 'w40', section: 'pp', division: 'pp1', month: '2026-09', label: 'с 01 по 06 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w41', section: 'pp', division: 'pp1', month: '2026-09', label: 'с 07 по 12 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w42', section: 'pp', division: 'pp1', month: '2026-09', label: 'с 14 по 19 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w43', section: 'pp', division: 'pp1', month: '2026-09', label: 'с 21 по 26 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w44', section: 'pp', division: 'pp1', month: '2026-09', label: 'с 28 сентября по 03 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w45', section: 'pp', division: 'pp1', month: '2026-10', label: 'с 05 по 10 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w46', section: 'pp', division: 'pp1', month: '2026-10', label: 'с 12 по 17 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w47', section: 'pp', division: 'pp1', month: '2026-10', label: 'с 19 по 24 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w48', section: 'pp', division: 'pp1', month: '2026-10', label: 'с 26 по 31 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w49', section: 'pp', division: 'pp1', month: '2026-11', label: 'с 02 по 07 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w50', section: 'pp', division: 'pp1', month: '2026-11', label: 'с 09 по 14 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-PP-na-1-korpus-na-09.11.2026-14.11.2026.pdf' },
      { id: 'w51', section: 'pp', division: 'pp1', month: '2026-11', label: 'с 16 по 21 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w52', section: 'pp', division: 'pp1', month: '2026-11', label: 'с 23 по 28 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-PP-na-1-korpus-na-23.11.2026-28.11.2026.pdf' },
      { id: 'w53', section: 'pp', division: 'pp2', month: '2026-09', label: 'с 01 по 06 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w54', section: 'pp', division: 'pp2', month: '2026-09', label: 'с 07 по 12 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w55', section: 'pp', division: 'pp2', month: '2026-09', label: 'с 14 по 19 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w56', section: 'pp', division: 'pp2', month: '2026-09', label: 'с 21 по 26 сентября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w57', section: 'pp', division: 'pp2', month: '2026-09', label: 'с 28 сентября по 03 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w58', section: 'pp', division: 'pp2', month: '2026-10', label: 'с 05 по 10 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w59', section: 'pp', division: 'pp2', month: '2026-10', label: 'с 12 по 17 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w60', section: 'pp', division: 'pp2', month: '2026-10', label: 'с 19 по 24 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w61', section: 'pp', division: 'pp2', month: '2026-10', label: 'с 26 по 31 октября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w62', section: 'pp', division: 'pp2', month: '2026-11', label: 'с 02 по 07 ноября', file: 'assets/schedule/demo-raspisanie.pdf' },
      { id: 'w63', section: 'pp', division: 'pp2', month: '2026-11', label: 'с 09 по 14 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-PP-na-2-korpus-na-09.11.2026-14.11.2026.pdf' },
      { id: 'w64', section: 'pp', division: 'pp2', month: '2026-11', label: 'с 16 по 21 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-PP-na-2-korpus-na-16.11.2026-21.11.2026.pdf' },
      { id: 'w65', section: 'pp', division: 'pp2', month: '2026-11', label: 'с 23 по 28 ноября', file: 'https://kutts.ru/wp-content/uploads/2026/11/Raspisanie-PP-na-2-korpus-na-23.11.2026-28.11.2026.pdf' },
    ],
    archive: 'https://kutts.ru/studentam/raspisanie-ariv/',
    updated: '2026-11-25',
    version: 2,
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  const defaults = () => clone(DEFAULTS);

  const load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const data = JSON.parse(raw);
      // старая демо-структура (плоский массив) больше не используется
      if (!data || Array.isArray(data) || !Array.isArray(data.weeks)) return defaults();
      if (data.version !== DEFAULTS.version) return defaults();
      return {
        bells: Array.isArray(data.bells) && data.bells.length ? data.bells : clone(DEFAULTS.bells),
        weeks: data.weeks,
        archive: data.archive || DEFAULTS.archive,
        updated: data.updated || DEFAULTS.updated,
        version: DEFAULTS.version,
      };
    } catch (err) {
      return defaults();
    }
  };

  const save = (data) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  };

  const section = (id) => SECTIONS.find((s) => s.id === id) || null;

  const divisionTitle = (sectionId, divisionId) => {
    const s = section(sectionId);
    if (!s) return '';
    const d = s.divisions.find((x) => x.id === divisionId);
    return d ? d.title : '';
  };

  const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
    'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

  const monthName = (key) => {
    const [y, m] = String(key || '').split('-');
    const index = Number(m) - 1;
    if (!MONTHS[index]) return 'Без месяца';
    return `${MONTHS[index]} ${y}`;
  };

  const monthsOf = (weeks) => {
    const map = new Map();
    weeks.forEach((w) => {
      const key = w.month || 'none';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(w);
    });
    return [...map.entries()].sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  };

  window.KuttsSchedule = {
    KEY, SECTIONS, defaults, load, save, section, divisionTitle, monthName, monthsOf,
  };
})();
