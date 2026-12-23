import test from 'node:test';
import assert from 'node:assert/strict';

import {
  clean,
  completeness,
  contactLinks,
  escapeHtml,
  fileNameFor,
  formatMonth,
  formatRange,
  isReady,
  normalizeCv,
  sortExperience,
  splitList,
  toArabicDigits,
} from './cv.js';

test('clean بيشيل المسافات الزيادة', () => {
  assert.equal(clean('  محمد   أحمد  '), 'محمد أحمد');
  assert.equal(clean(null), '');
});

test('splitList بيقسم على الفاصلة العربية والإنجليزي', () => {
  assert.deepEqual(splitList('أ, ب، ج'), ['أ', 'ب', 'ج']);
  assert.deepEqual(splitList(''), []);
});

test('formatMonth بيكتب الشهر بالعربي', () => {
  assert.equal(formatMonth('2021-03'), 'مارس ٢٠٢١');
  assert.equal(formatMonth('2019'), '٢٠١٩');
  assert.equal(formatMonth('2021-13'), '٢٠٢١');
  assert.equal(formatMonth('كلام'), 'كلام');
});

test('formatRange بيعمل مدى صحيح', () => {
  assert.equal(formatRange('2020-01', '2022-05'), 'يناير ٢٠٢٠ — مايو ٢٠٢٢');
  assert.equal(formatRange('2020-01', '', true), 'يناير ٢٠٢٠ — الآن');
  assert.equal(formatRange('', '2020-01'), 'يناير ٢٠٢٠');
  assert.equal(formatRange('', ''), '');
});

test('toArabicDigits بيحوّل الأرقام', () => {
  assert.equal(toArabicDigits('2024'), '٢٠٢٤');
});

test('normalizeCv بينضّف ويشيل الفاضي', () => {
  const cv = normalizeCv({
    name: '  محمد أحمد ',
    experience: [{ role: 'مطوّر', company: 'مو تك', from: '2021-01', current: true, details: 'أ، ب' }, {}],
    skills: 'JS, HTML',
  });
  assert.equal(cv.name, 'محمد أحمد');
  assert.equal(cv.experience.length, 1);
  assert.deepEqual(cv.experience[0].details, ['أ', 'ب']);
  assert.deepEqual(cv.skills, ['JS', 'HTML']);
});

test('normalizeCv بيفصل اللغة عن مستواها', () => {
  const cv = normalizeCv({ languages: 'العربية (أم), الإنجليزية (جيد)' });
  assert.deepEqual(cv.languages[0], { name: 'العربية', level: 'أم' });
  assert.deepEqual(cv.languages[1], { name: 'الإنجليزية', level: 'جيد' });
});

test('contactLinks بيبني روابط صحيحة', () => {
  const links = contactLinks({ phone: '0100 000 0000', email: 'a@b.com', link: 'motech.dev' });
  assert.equal(links[0].href, 'tel:01000000000');
  assert.equal(links[1].href, 'mailto:a@b.com');
  assert.equal(links[2].href, 'https://motech.dev');
  assert.equal(links[2].label, 'motech.dev');
});

test('contactLinks بيتجاهل الفاضي', () => {
  assert.deepEqual(contactLinks({}), []);
});

test('escapeHtml بيحمي من الوسم', () => {
  assert.equal(escapeHtml('<b>"x"&</b>'), '&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;');
});

test('isReady بيتطلب اسم وقسم واحد', () => {
  assert.equal(isReady(normalizeCv({ name: 'محمد' })), false);
  assert.equal(isReady(normalizeCv({ name: 'محمد', skills: 'JS' })), true);
});

test('completeness بيحسب النسبة', () => {
  const empty = completeness(normalizeCv({}));
  assert.equal(empty.percent, 0);
  const full = completeness(normalizeCv({
    name: 'محمد',
    title: 'مطوّر',
    contact: { email: 'a@b.com' },
    summary: 'ملخص',
    experience: [{ role: 'مطوّر' }],
    education: [{ degree: 'بكالوريوس' }],
    skills: 'JS, HTML, CSS',
    languages: 'العربية',
  }));
  assert.equal(full.percent, 100);
});

test('fileNameFor بينضّف الاسم', () => {
  assert.equal(fileNameFor('محمد أحمد'), 'محمد-أحمد-cv');
  assert.equal(fileNameFor(''), 'cv');
  assert.equal(fileNameFor('a/b:c'), 'a-b-c-cv');
});

test('sortExperience بيرتّب الأحدث الأول', () => {
  const sorted = sortExperience([
    { role: 'قديم', to: '2018-01' },
    { role: 'حالي', current: true },
    { role: 'أوسط', to: '2021-06' },
  ]);
  assert.deepEqual(sorted.map((item) => item.role), ['حالي', 'أوسط', 'قديم']);
});
