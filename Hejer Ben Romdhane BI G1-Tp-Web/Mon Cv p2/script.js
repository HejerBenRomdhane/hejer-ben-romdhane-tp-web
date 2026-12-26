(function () {
  'use strict';

  var root = document.documentElement;

  var themeBtn = document.getElementById('themeToggle');

  function updateThemeLabel() {
    var isDark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', isDark ? 'Passer en mode clair' : 'Passer en mode sombre');
  }

  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    updateThemeLabel();
  });
  updateThemeLabel();

  var toTop = document.getElementById('toTop');

  window.addEventListener('scroll', function () {
    toTop.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  var skills = document.querySelectorAll('.skill');

  if ('IntersectionObserver' in window) {
    var skillObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    skills.forEach(function (skill, i) {
      skill.style.transitionDelay = (i * 0.1) + 's';
      skillObserver.observe(skill);
    });
  } else {
    skills.forEach(function (skill) { skill.classList.add('in-view'); });
  }

  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  var navLinks = mainNav.querySelectorAll('a');

  function closeMenu() {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Ouvrir le menu');
  }

  navToggle.addEventListener('click', function () {
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });

  navLinks.forEach(function (link) { link.addEventListener('click', closeMenu); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  if ('IntersectionObserver' in window) {
    var sections = document.querySelectorAll('main section[id]');
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    nom: function (v) {
      if (v.length === 0) return 'Indique ton nom.';
      if (v.length < 2) return 'Le nom doit contenir au moins 2 caractères.';
      return '';
    },
    email: function (v) {
      if (v.length === 0) return 'Indique ton adresse e-mail.';
      if (!EMAIL_RE.test(v)) return 'Cette adresse e-mail n’est pas valide. Exemple : nom@exemple.com';
      return '';
    },
    message: function (v) {
      if (v.length === 0) return 'Écris ton message.';
      if (v.length < 10) return 'Le message doit contenir au moins 10 caractères.';
      return '';
    }
  };

  function validateField(input) {
    var message = rules[input.name](input.value.trim());
    var field = input.closest('.field');
    field.classList.toggle('invalid', message !== '');
    field.querySelector('.error').textContent = message;
    input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
    return message === '';
  }

  var inputs = form.querySelectorAll('input, textarea');

  inputs.forEach(function (input) {
    input.addEventListener('blur', function () { validateField(input); });
    input.addEventListener('input', function () {
      if (input.closest('.field').classList.contains('invalid')) validateField(input);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';

    var allValid = true;
    var firstInvalid = null;
    inputs.forEach(function (input) {
      if (!validateField(input)) {
        allValid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    });

    if (!allValid) {
      firstInvalid.focus();
      return;
    }

    var nom = form.nom.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();
    var subject = 'Contact depuis ton portfolio – ' + nom;
    var body = message + '\n\n' + nom + '\n' + email;

    window.location.href = 'mailto:hejerbenromdhane2000@gmail.com' +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    status.textContent = 'Merci ' + nom + ' ! Ton application de messagerie s’ouvre pour envoyer le message.';
    form.reset();
    inputs.forEach(function (i) { i.removeAttribute('aria-invalid'); });
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();