# المساهمة · Contributing

- بلاغ: قول المتصفح والنسخة، وإيه اللي ظهر في المعاينة أو في PDF.
- المنطق في `cv.js`؛ أي تغيير لازم يبقى معاه اختبار في `cv.test.js`.
- أي تغيير في تصميم الورقة لازم يتشاف في الطباعة كمان، مش على الشاشة بس
  (اطبع الصفحة PDF وافتحها قبل ما تبعت).
- شغّل `node --test` قبل أي Pull Request.
- مفيش مكتبات خارجية ولا خطوة بناء.

- Bug reports: say the browser and version, and what appeared in the preview or the PDF.
- Logic lives in `cv.js`; every change needs a test in `cv.test.js`.
- Any change to the sheet layout must be checked in print too, not just on screen
  (print the page to PDF and open it before sending).
- Run `node --test` before a pull request.
- No external dependencies, no build step.
