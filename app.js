import {
  completeness,
  contactLinks,
  escapeHtml,
  formatRange,
  isReady,
  normalizeCv,
  sortExperience,
} from './cv.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'motech-cv-v1';

const DEMO = {
  name: 'محمد أحمد',
  title: 'مطوّر واجهات أمامية',
  contact: { phone: '+20 122 073 0161', email: 'mohamed@example.com', city: 'القاهرة، مصر', link: 'linkedin.com/in/mohamed' },
  summary: 'مطوّر واجهات بخبرة في بناء تطبيقات ويب عربية سريعة ومتوافقة مع الموبايل، وبشتغل على تحسين الأداء وإتاحة الوصول.',
  experience: [
    { role: 'مطوّر واجهات أول', company: 'مو تك', from: '2022-03', to: '', current: true, details: 'بنيت لوحة تحكم عربية بتستخدمها فرق المحتوى يوميًا\nقلّلت زمن تحميل الصفحة الرئيسية بنسبة ٤٠٪' },
    { role: 'مطوّر واجهات', company: 'شركة حلول', from: '2019-06', to: '2022-02', current: false, details: 'طوّرت متجر إلكتروني RTL من الأول' },
  ],
  education: [{ degree: 'بكالوريوس هندسة حاسبات', school: 'جامعة القاهرة', from: '2015', to: '2019' }],
  skills: 'JavaScript, TypeScript, React, CSS, Figma, Git',
  languages: 'العربية (أم), الإنجليزية (جيد)',
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* التخزين المحلي مش متاح — بنكمّل */
  }
  return structuredClone(DEMO);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* التخزين المحلي مش متاح — بنكمّل */
  }
}

/* ----------------------------- الصفوف المتكررة ----------------------------- */

function renderItems(kind) {
  const list = $(`${kind}-list`);
  list.textContent = '';
  const items = state[kind] || [];

  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'item';

    const head = document.createElement('div');
    head.className = 'item-head';
    const label = document.createElement('span');
    label.textContent = `${kind === 'experience' ? 'خبرة' : 'تعليم'} ${index + 1}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'شيل';
    remove.addEventListener('click', () => {
      state[kind].splice(index, 1);
      refresh();
    });
    head.append(label, remove);
    card.append(head);

    const fields = kind === 'experience'
      ? [['role', 'المسمى'], ['company', 'الشركة'], ['from', 'من (YYYY-MM)'], ['to', 'لـ (YYYY-MM)']]
      : [['degree', 'المؤهل'], ['school', 'الجهة'], ['from', 'من'], ['to', 'لـ']];

    for (let i = 0; i < fields.length; i += 2) {
      const row = document.createElement('div');
      row.className = 'row2';
      for (const [key, placeholder] of fields.slice(i, i + 2)) {
        const wrap = document.createElement('div');
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = placeholder;
        input.value = item[key] || '';
        input.setAttribute('aria-label', placeholder);
        input.addEventListener('input', () => {
          state[kind][index][key] = input.value;
          refresh(false);
        });
        const tag = document.createElement('label');
        tag.textContent = placeholder;
        wrap.append(tag, input);
        row.append(wrap);
      }
      card.append(row);
    }

    if (kind === 'experience') {
      const details = document.createElement('textarea');
      details.placeholder = 'إنجازاتك، سطر في كل سطر';
      details.value = Array.isArray(item.details) ? item.details.join('\n') : (item.details || '');
      details.addEventListener('input', () => {
        state.experience[index].details = details.value;
        refresh(false);
      });
      const tag = document.createElement('label');
      tag.textContent = 'إنجازاتك (سطر لكل نقطة)';
      card.append(tag, details);

      const currentWrap = document.createElement('label');
      currentWrap.style.display = 'flex';
      currentWrap.style.alignItems = 'center';
      currentWrap.style.gap = '8px';
      currentWrap.style.marginTop = '8px';
      const current = document.createElement('input');
      current.type = 'checkbox';
      current.checked = Boolean(item.current);
      current.style.width = 'auto';
      current.addEventListener('change', () => {
        state.experience[index].current = current.checked;
        refresh();
      });
      currentWrap.append(current, document.createTextNode('شغّال هنا حاليًا'));
      card.append(currentWrap);
    }

    list.append(card);
  });
}

document.addEventListener('click', (event) => {
  const add = event.target.closest('[data-add]');
  if (!add) return;
  const kind = add.dataset.add;
  state[kind] = state[kind] || [];
  state[kind].push(kind === 'experience'
    ? { role: '', company: '', from: '', to: '', current: false, details: '' }
    : { degree: '', school: '', from: '', to: '' });
  refresh();
});

/* -------------------------------- الورقة -------------------------------- */

function section(title, body) {
  if (!body) return '';
  return `<h3>${escapeHtml(title)}</h3>${body}`;
}

function renderSheet(cv) {
  const contacts = contactLinks(cv.contact)
    .map((link) => (link.href
      ? `<li><a class="ltr" href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`
      : `<li>${escapeHtml(link.label)}</li>`))
    .join('');

  const experience = sortExperience(cv.experience).map((item) => {
    const range = formatRange(item.from, item.to, item.current);
    const points = item.details.length
      ? `<ul>${item.details.map((detail) => `<li>${escapeHtml(detail)}</li>`).join('')}</ul>`
      : '';
    return `<div class="entry">
      <div class="entry-top">
        <span class="entry-role">${escapeHtml(item.role || '')}</span>
        <span class="entry-date">${escapeHtml(range)}</span>
      </div>
      ${item.company ? `<div class="entry-org">${escapeHtml(item.company)}</div>` : ''}
      ${points}
    </div>`;
  }).join('');

  const education = cv.education.map((item) => {
    const range = formatRange(item.from, item.to);
    return `<div class="entry">
      <div class="entry-top">
        <span class="entry-role">${escapeHtml(item.degree || '')}</span>
        <span class="entry-date">${escapeHtml(range)}</span>
      </div>
      ${item.school ? `<div class="entry-org">${escapeHtml(item.school)}</div>` : ''}
    </div>`;
  }).join('');

  const skills = cv.skills.length
    ? `<ul class="chips">${cv.skills.map((skill) => `<li>${escapeHtml(skill)}</li>`).join('')}</ul>`
    : '';

  const languages = cv.languages.length
    ? cv.languages.map((item) => `<p class="lang-line"><span>${escapeHtml(item.name)}</span>${item.level ? `<span class="lang-level">${escapeHtml(item.level)}</span>` : ''}</p>`).join('')
    : '';

  $('sheet').innerHTML = `
    <h2 class="cv-name">${escapeHtml(cv.name || 'اسمك هنا')}</h2>
    ${cv.title ? `<p class="cv-title">${escapeHtml(cv.title)}</p>` : ''}
    ${contacts ? `<ul class="cv-contact">${contacts}</ul>` : ''}
    <hr>
    ${section('نبذة', cv.summary ? `<p>${escapeHtml(cv.summary)}</p>` : '')}
    ${section('الخبرة', experience)}
    ${section('التعليم', education)}
    ${section('المهارات', skills)}
    ${section('اللغات', languages)}
  `;
}

/* --------------------------------- الحالة -------------------------------- */

function readFields() {
  state.name = $('name').value;
  state.title = $('title').value;
  state.contact = {
    phone: $('phone').value,
    email: $('email').value,
    city: $('city').value,
    link: $('link').value,
  };
  state.summary = $('summary').value;
  state.skills = $('skills').value;
  state.languages = $('languages').value;
}

function writeFields() {
  $('name').value = state.name || '';
  $('title').value = state.title || '';
  $('phone').value = state.contact?.phone || '';
  $('email').value = state.contact?.email || '';
  $('city').value = state.contact?.city || '';
  $('link').value = state.contact?.link || '';
  $('summary').value = state.summary || '';
  $('skills').value = Array.isArray(state.skills) ? state.skills.join(', ') : (state.skills || '');
  $('languages').value = Array.isArray(state.languages) ? state.languages.join(', ') : (state.languages || '');
}

function refresh(rerenderItems = true) {
  if (rerenderItems) {
    readFields();
    renderItems('experience');
    renderItems('education');
  }
  const cv = normalizeCv(state);
  renderSheet(cv);
  const score = completeness(cv);
  $('score').textContent = `جاهز ${score.percent}٪ · ${score.done} من ${score.total} أقسام مكتملة`;
  $('print').disabled = !isReady(cv);
  saveState();
}

for (const id of ['name', 'title', 'phone', 'email', 'city', 'link', 'summary', 'skills', 'languages']) {
  $(id).addEventListener('input', () => refresh(false));
}

$('print').addEventListener('click', () => {
  readFields();
  saveState();
  window.print();
});

$('reset').addEventListener('click', () => {
  state = { name: '', title: '', contact: {}, summary: '', experience: [], education: [], skills: '', languages: '' };
  writeFields();
  refresh();
});

/* --------------------------------- البدء --------------------------------- */

writeFields();
renderItems('experience');
renderItems('education');
refresh(false);

window.addEventListener('beforeprint', () => {
  readFields();
  renderSheet(normalizeCv(state));
});
