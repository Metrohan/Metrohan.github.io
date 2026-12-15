/* =========================================================
   metrohan.github.io — vanilla JS only.
   ========================================================= */

const translations = {
  tr: {
    messageLength: 'Mesaj en az 10 karakter olmalı.',
    messageWords: 'Mesaj en az 3 kelime içermeli.',
    repeatedCharacters: 'Çok fazla tekrarlayan karakter var.',
    repeatedWord: 'Bir kelime çok fazla tekrarlanıyor.',
    numericSequence: 'Mesajda uzun bir sayı dizisi var.',
    validMessage: 'Mesaj iyi görünüyor.',
    validationIntro: 'Lütfen şunları düzelt',
    sending: 'Gönderiliyor…',
    sent: 'Teşekkürler, mesajın ulaştı. En kısa sürede dönüş yapacağım.',
    sendFailed: 'Form gönderilemedi.',
    emailDirectly: 'Doğrudan e-posta gönder',
    send: 'Gönder',
    contactSubject: 'Portfolyo iletişim',
    name: 'İsim',
    email: 'E-posta',
    noActivity: 'Son 90 günde herkese açık aktivite yok.',
    activityUnavailable: 'GitHub aktivitesi yüklenemedi.',
    activity: 'aktivite',
    events: {
      PushEvent: 'push',
      CreateEvent: 'oluşturma',
      ForkEvent: 'fork',
      WatchEvent: 'yıldız',
      PullRequestEvent: 'PR',
      IssuesEvent: 'issue',
    },
  },
  en: {
    messageLength: 'Enter at least 10 characters.',
    messageWords: 'Enter at least 3 words.',
    repeatedCharacters: 'The message contains too many repeated characters.',
    repeatedWord: 'A word appears too many times.',
    numericSequence: 'The message contains a long sequence of digits.',
    validMessage: 'Your message looks good.',
    validationIntro: 'Please fix the following',
    sending: 'Sending…',
    sent: 'Thanks for your message. I’ll get back to you as soon as I can.',
    sendFailed: 'The form could not be submitted.',
    emailDirectly: 'Send an email directly',
    send: 'Send',
    contactSubject: 'Portfolio contact',
    name: 'Name',
    email: 'Email',
    noActivity: 'No public activity in the last 90 days.',
    activityUnavailable: 'GitHub activity could not be loaded.',
    activity: 'activity',
    events: {
      PushEvent: 'push',
      CreateEvent: 'create',
      ForkEvent: 'fork',
      WatchEvent: 'star',
      PullRequestEvent: 'PR',
      IssuesEvent: 'issue',
    },
  },
};
const copy = translations[document.documentElement.lang] ?? translations.tr;

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initLanguageSwitch();
  initSpine();
  initReveal();
  initBackToTop();
  initContactForm();
  loadGitHubData();
});

/* ---------- Nav: mobile toggle + active-section highlight ---------- */

function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  if (!sections.length || !navLinks.length) return;

  const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = byId.get(entry.target.id);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.remove('active'));
          link.classList.add('active');
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => observer.observe(s));
}

function initLanguageSwitch() {
  const link = document.querySelector('[data-language-switch]');
  if (!link) return;

  const destination = new URL(link.href);
  function carrySection() {
    const hash = window.location.hash;
    destination.hash = document.getElementById(hash.slice(1)) ? hash : '';
    link.href = destination.href;
  }

  carrySection();
  window.addEventListener('hashchange', carrySection);
}

/* ---------- Spine fill: the one signature scroll-linked device ---------- */

function initSpine() {
  const zone = document.querySelector('.spine-zone');
  const fill = document.querySelector('.spine-fill');
  if (!zone || !fill) return;

  let ticking = false;
  function update() {
    const rect = zone.getBoundingClientRect();
    const viewportMid = window.innerHeight * 0.5;
    const progress = Math.min(1, Math.max(0, (viewportMid - rect.top) / rect.height));
    fill.style.setProperty('--spine-progress', `${progress * 100}%`);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  });
  update();
}

/* ---------- Scroll reveal: fast, small, once ---------- */

function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );
  document.documentElement.classList.add('has-reveal');
  items.forEach((el) => observer.observe(el));
}

/* ---------- Back to top ---------- */

function initBackToTop() {
  const btn = document.querySelector('.to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 480);
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- Contact form: lightweight spam heuristics + Formspree + mailto fallback ---------- */

function detectGibberish(text) {
  const errors = [];
  const clean = text.trim().replace(/\s+/g, ' ');

  if (clean.length < 10) errors.push(copy.messageLength);

  const words = clean.split(' ').filter(Boolean);
  if (words.length < 3) errors.push(copy.messageWords);

  if (/(.)\1{4,}/.test(clean)) errors.push(copy.repeatedCharacters);

  const counts = {};
  words.forEach((w) => {
    const key = w.toLowerCase().replace(/[^\wğüşıöç]/gi, '');
    if (key.length > 2) counts[key] = (counts[key] || 0) + 1;
  });
  if (Object.values(counts).some((c) => c > 4)) errors.push(copy.repeatedWord);

  if (/[0-9]{6,}/.test(clean)) errors.push(copy.numericSequence);

  return { isValid: errors.length === 0, errors };
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');
  const messageField = document.getElementById('message');
  const formMessage = document.getElementById('formMessage');

  function setFieldState(field, hint, state, text) {
    field.classList.remove('invalid', 'valid');
    hint.className = 'field-hint';
    if (state === 'invalid') {
      field.classList.add('invalid');
      hint.classList.add('error');
      hint.textContent = text;
    } else if (state === 'valid') {
      field.classList.add('valid');
      hint.classList.add('success');
      hint.textContent = text;
    } else {
      hint.textContent = '';
    }
  }

  if (messageField) {
    const wrapper = messageField.closest('.field');
    const hint = wrapper.querySelector('.field-hint');
    let t;
    messageField.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!this.value.trim()) return setFieldState(wrapper, hint, 'idle', '');
        const { isValid, errors } = detectGibberish(this.value);
        setFieldState(wrapper, hint, isValid ? 'valid' : 'invalid', isValid ? copy.validMessage : errors[0]);
      }, 400);
    });
  }

  function showMessage(text, type) {
    formMessage.innerHTML = text;
    formMessage.className = `form-message show ${type}`;
    setTimeout(() => formMessage.classList.remove('show'), 8000);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());

    const { isValid, errors } = detectGibberish(data.message || '');
    if (!isValid) {
      showMessage(`${copy.validationIntro}<br>${errors.join('<br>')}`, 'error');
      return;
    }

    submitBtn.disabled = true;
    submitText.textContent = copy.sending;

    try {
      const response = await fetch('https://formspree.io/f/mldladjo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Formspree request failed');
      showMessage(copy.sent, 'success');
      form.reset();
    } catch (err) {
      console.error(err);
      const subject = encodeURIComponent(`${copy.contactSubject}: ${data.subject || ''}`);
      const body = encodeURIComponent(
        `${copy.name}: ${data.firstName || ''} ${data.lastName || ''}\n${copy.email}: ${data.email || ''}\n\n${data.message || ''}`
      );
      const mailto = `mailto:metehangnen@gmail.com?subject=${subject}&body=${body}`;
      showMessage(`${copy.sendFailed} <a href="${mailto}" style="text-decoration:underline">${copy.emailDirectly}</a>.`, 'error');
    } finally {
      submitBtn.disabled = false;
      submitText.textContent = copy.send;
    }
  });
}

/* ---------- GitHub live stats + activity + languages ---------- */

async function loadGitHubData() {
  const username = 'Metrohan';
  const repoEl = document.getElementById('githubRepos');
  const starEl = document.getElementById('githubStars');
  const followerEl = document.getElementById('githubFollowers');
  const commitEl = document.getElementById('githubCommits');
  if (!repoEl) return;

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100`),
    ]);
    if (!userRes.ok || !reposRes.ok) throw new Error('GitHub API unavailable');

    const user = await userRes.json();
    const repos = await reposRes.json();

    repoEl.textContent = user.public_repos;
    followerEl.textContent = user.followers;
    starEl.textContent = repos.reduce((sum, r) => sum + r.stargazers_count, 0);

    const since = new Date();
    since.setDate(since.getDate() - 30);
    try {
      const commitsRes = await fetch(
        `https://api.github.com/search/commits?q=author:${username}+committer-date:>${since.toISOString().slice(0, 10)}`
      );
      if (commitsRes.ok) {
        const commitsData = await commitsRes.json();
        commitEl.textContent = commitsData.total_count;
      } else {
        commitEl.textContent = '—';
      }
    } catch {
      commitEl.textContent = '—';
    }

    loadActivity(username);
    loadLanguages(repos);
  } catch (err) {
    console.error(err);
    repoEl.textContent = '—';
    starEl.textContent = '—';
    followerEl.textContent = '—';
    commitEl.textContent = '—';
    showActivityStatus(document.getElementById('githubActivity'), copy.activityUnavailable);
  }
}

function showActivityStatus(container, message) {
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'activity-row';
  const date = document.createElement('span');
  date.className = 'mono';
  date.textContent = '—';
  const status = document.createElement('span');
  status.textContent = message;
  row.append(date, status);
  container.replaceChildren(row);
}

async function loadActivity(username) {
  const container = document.getElementById('githubActivity');
  if (!container) return;
  try {
    const res = await fetch(`https://api.github.com/users/${username}/events?per_page=6`);
    if (!res.ok) throw new Error('activity unavailable');
    const events = await res.json();
    container.innerHTML = '';

    events.slice(0, 6).forEach((event) => {
      const row = document.createElement('div');
      row.className = 'activity-row';

      const dateSpan = document.createElement('span');
      dateSpan.className = 'mono';
      dateSpan.textContent = new Date(event.created_at).toISOString().slice(0, 10);

      const verbSpan = document.createElement('span');
      verbSpan.className = 'verb mono';
      verbSpan.textContent = copy.events[event.type] ?? copy.activity;

      const repoLink = document.createElement('a');
      repoLink.className = 'repo';
      repoLink.href = `https://github.com/${event.repo.name.split('/').map(encodeURIComponent).join('/')}`;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener';
      repoLink.textContent = event.repo.name;

      row.append(dateSpan, verbSpan, repoLink);
      container.appendChild(row);
    });

    if (!events.length) showActivityStatus(container, copy.noActivity);
  } catch {
    showActivityStatus(container, copy.activityUnavailable);
  }
}

function loadLanguages(repos) {
  const container = document.getElementById('githubLanguages');
  if (!container) return;
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  container.innerHTML = '';
  top.forEach(([lang, count]) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = `${lang} · ${count}`;
    container.appendChild(chip);
  });
}
