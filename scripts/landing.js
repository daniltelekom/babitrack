window.SITE_CONFIG = {
  domain: 'https://www.babitracker.ru',
  googlePlayUrl:
    'https://play.google.com/store/apps/details?id=com.babytracker.baby_tracker',
  appGalleryUrl:
    'https://appgallery.cloud.huawei.com/ag/n/app/C118366079?locale=ru_RU',
  pwaUrl: '/app/',
  proActivateUrl: '/app/',
  privacyUrl: '/privacy.html',
  termsUrl: '/terms.html',
  contactEmail: 'babytracker@mail.ru',
  metrikaId: 112530811,
};

(function applySiteConfig() {
  const c = window.SITE_CONFIG;
  document.querySelectorAll('[data-store="google-play"]').forEach((el) => {
    el.href = c.googlePlayUrl;
  });
  document.querySelectorAll('[data-store="app-gallery"]').forEach((el) => {
    el.href = c.appGalleryUrl;
  });
  document.querySelectorAll('[data-store="pwa"]').forEach((el) => {
    el.href = c.pwaUrl;
  });
  document.querySelectorAll('[data-link="pro"]').forEach((el) => {
    el.href = c.proActivateUrl;
  });
  document.querySelectorAll('[data-link="privacy"]').forEach((el) => {
    el.href = c.privacyUrl;
  });
  document.querySelectorAll('[data-link="terms"]').forEach((el) => {
    el.href = c.termsUrl;
  });
  document.querySelectorAll('[data-link="contact"]').forEach((el) => {
    el.href = `mailto:${c.contactEmail}`;
  });
})();

const revealEls = document.querySelectorAll('.mcard, .record-card');
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.15 },
);
revealEls.forEach((el) => io.observe(el));

const sections = [
  'feed',
  'sleep',
  'diaper',
  'hygiene',
  'growth',
  'health',
  'mom',
  'activity',
  'moments',
];
const specLinks = document.querySelectorAll('#spectrum a');
const navLinks = document.querySelectorAll('#mainNav a');
const byId = (id) => document.getElementById(id);
const obs = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        specLinks.forEach((a) => {
          a.style.color = a.getAttribute('href') === `#${id}` ? '#FAF8F4' : '';
        });
        navLinks.forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -50% 0px' },
);
sections.forEach((id) => {
  const el = byId(id);
  if (el) obs.observe(el);
});

/* --- Интерактивный макет телефона: описание модуля по клику --- */
(function phoneModules() {
  const MODS = {
    feed: { t: 'Кормление', c: '#F0913A', d: 'Записывайте ГВ, сцеживание, бутылочку и прикорм. Видно, когда было последнее кормление и сколько всего за день.', chips: ['ГВ', 'Сцеживание', 'Бутылочка', 'Прикорм', 'Итоги за день'] },
    sleep: { t: 'Сон', c: '#8C7CEE', d: 'Включайте таймер сна или плача одной кнопкой. В итогах за день видно, сколько и когда спал малыш.', chips: ['Сон', 'Плач', 'Итоги'] },
    diaper: { t: 'Подгузники', c: '#22BFA0', d: 'Отмечайте смену подгузника и стул за пару касаний. Удобно показать врачу, как всё было за неделю.', chips: ['Мокрый / сухой / смешанный', 'Стул', 'Итог'] },
    hygiene: { t: 'Гигиена', c: '#1FB0C4', d: 'Напоминает и фиксирует купание и уход, чтобы ничего не забыть и не делать дважды.', chips: ['Купание', 'Уши / глаза', 'Ногти', 'Подмывание', 'Уход за кожей'] },
    growth: { t: 'Замеры', c: '#EA5C93', d: 'Вносите вес, рост и обхваты. Приложение строит графики, и динамику видно сразу.', chips: ['Вес', 'Рост', 'Голова', 'Грудь', 'Живот', 'Общий график', 'Физическое развитие'] },
    health: { t: 'Здоровье', c: '#E8415F', d: 'Прививки, температура, лекарства и симптомы в одном месте. Всё можно выгрузить в PDF на приём к врачу.', chips: ['Зубы', 'Температура', 'Прививки', 'Лекарства', 'Симптомы', 'Поход к врачу', 'Чек-листы', 'Документы'] },
    mom: { t: 'Мама', c: '#E8AC3D', d: 'Отдельный раздел для самой мамы: самочувствие, настроение, сон и восстановление после родов.', chips: ['Велнес', 'Настроение', 'Сон', 'Вес', 'Цикл', 'Лохии', 'Тренировки', 'Журнал', 'Лекарства'] },
    activity: { t: 'Активность', c: '#7A6CE5', d: 'Прогулки, время на животике и игры: видно, сколько малыш двигался и играл за день.', chips: ['Прогулки', 'На животике', 'Игры'] },
    moments: { t: 'Моменты', c: '#EC66A3', d: 'Фотогалерея первых улыбок, шагов и других важных моментов, которые хочется сохранить.', chips: ['Фотогалерея моментов'] },
  };
  const sheet = document.getElementById('phoneSheet');
  if (!sheet) return;
  const phone = sheet.closest('.phone');
  const titleEl = document.getElementById('sheetTitle');
  const descEl = document.getElementById('sheetDesc');
  const chipsEl = document.getElementById('sheetChips');
  const moreEl = document.getElementById('sheetMore');
  let current = null;

  function close() {
    sheet.hidden = true;
    current = null;
    phone.querySelectorAll('.phone-tile.is-active').forEach((t) => t.classList.remove('is-active'));
  }
  function open(id) {
    const m = MODS[id];
    if (!m) return;
    if (current === id) return close();
    current = id;
    titleEl.textContent = m.t;
    descEl.textContent = m.d;
    chipsEl.innerHTML = '';
    m.chips.forEach((c) => {
      const s = document.createElement('span');
      s.textContent = c;
      chipsEl.appendChild(s);
    });
    sheet.style.setProperty('--sheet-accent', m.c);
    moreEl.setAttribute('href', '#' + id);
    sheet.hidden = false;
    phone.querySelectorAll('.phone-tile').forEach((t) => t.classList.toggle('is-active', t.dataset.mod === id));
    if (window.ym && window.SITE_CONFIG && window.SITE_CONFIG.metrikaId) {
      window.ym(window.SITE_CONFIG.metrikaId, 'reachGoal', 'phone_module_click', { module: id });
    }
  }
  phone.querySelectorAll('[data-mod]').forEach((el) => {
    el.addEventListener('click', () => open(el.dataset.mod));
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(el.dataset.mod);
        }
      });
    }
  });
  sheet.querySelector('.sheet-close').addEventListener('click', close);
  moreEl.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  document.addEventListener('click', (e) => {
    if (!sheet.hidden && !phone.contains(e.target)) close();
  });
})();
