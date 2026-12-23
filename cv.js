/* منطق السيرة الذاتية النقي — من غير DOM، عشان يتختبر في Node. */

export const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toArabicDigits(text) {
  return String(text ?? '').replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function splitList(text) {
  return String(text ?? '')
    .split(/[,،\n;]+/)
    .map((item) => clean(item))
    .filter(Boolean);
}

export function formatMonth(value) {
  const text = clean(value);
  if (!text) return '';
  const match = text.match(/^(\d{4})(?:-(\d{1,2}))?$/);
  if (!match) return text;
  const year = toArabicDigits(match[1]);
  if (!match[2]) return year;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return year;
  return `${MONTHS[month - 1]} ${year}`;
}

export function formatRange(from, to, current = false) {
  const start = formatMonth(from);
  const end = current ? 'الآن' : formatMonth(to);
  if (!start && !end) return '';
  if (!start) return end;
  if (!end) return start;
  return `${start} — ${end}`;
}

export function normalizeCv(raw = {}) {
  const contact = raw.contact || {};
  return {
    name: clean(raw.name),
    title: clean(raw.title),
    contact: {
      phone: clean(contact.phone),
      email: clean(contact.email),
      city: clean(contact.city),
      link: clean(contact.link),
    },
    summary: clean(raw.summary),
    experience: (raw.experience || [])
      .map((item) => ({
        role: clean(item.role),
        company: clean(item.company),
        from: clean(item.from),
        to: clean(item.to),
        current: Boolean(item.current),
        details: splitList(item.details),
      }))
      .filter((item) => item.role || item.company),
    education: (raw.education || [])
      .map((item) => ({
        degree: clean(item.degree),
        school: clean(item.school),
        from: clean(item.from),
        to: clean(item.to),
      }))
      .filter((item) => item.degree || item.school),
    skills: splitList(raw.skills),
    languages: splitList(raw.languages).map((entry) => {
      const [name, level] = entry.split(/\s*[(:|-]\s*/);
      return { name: clean(name), level: clean((level || '').replace(/\)/g, '')) };
    }),
    projects: (raw.projects || [])
      .map((item) => ({ name: clean(item.name), detail: clean(item.detail) }))
      .filter((item) => item.name),
  };
}

export function contactLinks(contact = {}) {
  const links = [];
  const phone = clean(contact.phone);
  if (phone) {
    const digits = phone.replace(/[^\d+]/g, '');
    links.push({ label: phone, href: `tel:${digits}`, kind: 'phone' });
  }
  const email = clean(contact.email);
  if (email) links.push({ label: email, href: `mailto:${email}`, kind: 'email' });
  const city = clean(contact.city);
  if (city) links.push({ label: city, href: '', kind: 'city' });
  const link = clean(contact.link);
  if (link) {
    const href = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    links.push({ label: link.replace(/^https?:\/\//i, ''), href, kind: 'link' });
  }
  return links;
}

export function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isReady(cv) {
  return Boolean(cv && cv.name && (cv.experience.length || cv.education.length || cv.skills.length));
}

export function completeness(cv) {
  const checks = [
    Boolean(cv.name),
    Boolean(cv.title),
    Boolean(cv.contact.phone || cv.contact.email),
    Boolean(cv.summary),
    cv.experience.length > 0,
    cv.education.length > 0,
    cv.skills.length >= 3,
    cv.languages.length > 0,
  ];
  const done = checks.filter(Boolean).length;
  return { done, total: checks.length, percent: Math.round((done / checks.length) * 100) };
}

export function fileNameFor(name, fallback = 'cv') {
  const base = clean(name).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, '-');
  return base ? `${base}-cv` : fallback;
}

export function sortExperience(items = []) {
  return [...items].sort((a, b) => {
    const aKey = a.current ? '9999-99' : a.to || a.from || '';
    const bKey = b.current ? '9999-99' : b.to || b.from || '';
    return String(bKey).localeCompare(String(aKey));
  });
}
