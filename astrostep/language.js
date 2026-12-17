'use strict';

const astroLanguage = (() => {
  const languageKey = 'astro-step.language';
  const languageGroup = document.querySelector('.language');
  const buttons = [...languageGroup.querySelectorAll('button')];
  const copy = [...document.querySelectorAll('[data-copy]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const english = Object.fromEntries(copy.map((element) => [element.dataset.copy, element.textContent]));
  const georgian = {
    title: 'ასტრო სტეპი',
    tagline: 'გაიცანი ცა, რომლის ქვეშაც დაიბადე.',
    begin: 'დაწყება',
    back: 'უკან',
    details: 'პირადი მონაცემები',
    name: 'სახელი',
    gender: 'სქესი',
    male: 'მამრობითი',
    female: 'მდედრობითი',
    birthDate: 'დაბადების თარიღი',
    dateExample: 'მაგ. 2013 წლის 16 იანვარი',
    birthTime: 'დაბადების დრო',
    timeExample: 'არასავალდებულო, მაგ. დილის 11:50',
    birthLocation: 'დაბადების ადგილი',
    continue: 'გაგრძელება',
    working: 'შენი დაბადების რუკა მზადდება!',
    reset: 'თავიდან დაწყება',
    management: 'მართვა',
    download: 'JSON ფაილის ჩამოტვირთვა',
    downloadInstructions: 'ChatGPT-ის ინსტრუქციის ჩამოტვირთვა',
    importWrapped: 'Wrapped-ის JSON ფაილის ატვირთვა',
    closeWrapped: 'Wrapped-ის დახურვა',
    participant: 'მონაწილე',
    previous: 'წინა',
    next: 'შემდეგი',
  };
  const fields = ['name', 'birth-date', 'birth-time', 'birth-location'].map((id) => document.getElementById(id));
  let active = 'en';
  let changing = false;

  function apply(language) {
    active = language;
    const isGeorgian = language === 'ka';
    const translations = isGeorgian ? georgian : english;
    document.documentElement.lang = language;
    document.title = translations.title;
    languageGroup.setAttribute('aria-label', isGeorgian ? 'ენა' : 'Language');

    for (const element of copy) element.textContent = translations[element.dataset.copy];
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.language === active));
    for (const field of fields) field.setCustomValidity('');
    fields[0].placeholder = isGeorgian ? 'შენი სახელი' : 'Your name';
    fields[3].placeholder = isGeorgian ? 'ნაგულისხმევი: თბილისი, საქართველო' : 'Tbilisi, Georgia by default';
    document.dispatchEvent(new Event('astro:languagechange'));
  }

  async function select(language) {
    if (language === active || changing) return;
    changing = true;
    const screen = document.querySelector('.screen:not([hidden])');
    const playMotion = !motion.matches && typeof screen.animate === 'function';

    try {
      if (playMotion) {
        const leave = screen.animate([
          { transform: 'none', opacity: 1 },
          { transform: 'translateY(17px) scale(.965, .94) rotate(-1.5deg)', opacity: 0 },
        ], { duration: 180, easing: 'ease-in', fill: 'forwards' });
        await leave.finished;
        leave.cancel();
      }
      apply(language);
      if (playMotion) {
        await screen.animate([
          { transform: 'translateY(17px) scale(.965, .94) rotate(1.5deg)', opacity: 0 },
          { transform: 'translateY(-3px) scale(1.008, 1.014)', opacity: 1, offset: .72 },
          { transform: 'none', opacity: 1 },
        ], { duration: 360, easing: 'cubic-bezier(.22,.68,.24,1)' }).finished;
      }
    } finally {
      changing = false;
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', async () => {
      await select(button.dataset.language);
      try { localStorage.setItem(languageKey, active); } catch { /* Optional preference. */ }
    });
  }

  try {
    if (localStorage.getItem(languageKey) === 'ka') apply('ka');
  } catch { /* English remains available when optional storage is unavailable. */ }

  return { requiredText: () => active === 'ka' ? 'გთხოვ, შეავსე ეს ველი.' : 'Please fill in this field.' };
})();
