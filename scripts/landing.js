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
