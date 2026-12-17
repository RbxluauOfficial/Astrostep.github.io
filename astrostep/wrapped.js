'use strict';

const astroWrapped = (() => {
  const byId = (id) => document.getElementById(id);
  const signFields = ['sunSign', 'moonSign', 'risingSign'];
  const labels = {
    en: {
      chapter2026: 'Your 2026 Astrology Wrapped',
      chapter2027: 'What 2027 holds for you',
      profile: 'Your cosmic profile',
      sun: 'Sun sign', moon: 'Moon sign', rising: 'Rising sign',
      development: 'This year, you specialised in…',
      words: '2026 in three words',
      month: 'Your defining month',
      strength: 'Your underrated strength',
      planet: 'The planet that defined your year',
      chapter: 'Your next chapter',
      developments: 'What to look forward to',
      window: 'Your window of opportunity',
      unexpected: 'Something unexpected',
      word: 'Your word for 2027',
      final: 'A final thought',
      footer: 'Astrology is for entertainment and symbolic interpretation.',
      slide: (number, total) => `Slide ${number} of ${total}`,
      unreadable: 'This file could not be read as JSON.',
      wrongFile: 'Choose the finished Wrapped report JSON from ChatGPT.',
      invalid: (path) => `Check the field “${path}” in the Wrapped report JSON.`,
      missingTranslation: 'This report is in Georgian. Import a bilingual report to read it in English.',
    },
    ka: {
      chapter2026: 'შენი 2026 წლის ასტროლოგიური შეჯამება',
      chapter2027: 'რას გიმზადებს 2027 წელი',
      profile: 'შენი ასტროლოგიური პროფილი',
      sun: 'მზის ნიშანი', moon: 'მთვარის ნიშანი', rising: 'ასცენდენტი',
      development: 'წელს ყველაზე მეტად განივითარე…',
      words: '2026 წელი სამ სიტყვაში',
      month: 'შენი მნიშვნელოვანი თვე',
      strength: 'შენი შეუმჩნეველი ძლიერი მხარე',
      planet: 'პლანეტა, რომელმაც შენი წელი განსაზღვრა',
      chapter: 'შენი შემდეგი თავი',
      developments: 'რას უნდა ელოდო',
      window: 'შესაძლებლობების პერიოდი',
      unexpected: 'რაღაც მოულოდნელი',
      word: 'შენი სიტყვა 2027 წლისთვის',
      final: 'ერთი ბოლო აზრი',
      footer: 'ასტროლოგია გასართობი და სიმბოლური ინტერპრეტაციაა.',
      slide: (number, total) => `სლაიდი ${number} / ${total}`,
      unreadable: 'ფაილის JSON ფორმატში წაკითხვა ვერ მოხერხდა.',
      wrongFile: 'აირჩიე ChatGPT-ის მიერ მომზადებული Wrapped-ის JSON ფაილი.',
      invalid: (path) => `Wrapped-ის JSON ფაილში გადაამოწმე „${path}“ ველი.`,
      missingTranslation: 'ანგარიში ინგლისურადაა. ქართულად წასაკითხად ატვირთე ორენოვანი ანგარიში.',
    },
  };

  function assertValid(condition, path) {
    if (!condition) throw new Error(path);
  }

  function requireText(value, path) {
    assertValid(typeof value === 'string' && value.trim(), path);
  }

  function requireFields(object, path, fields) {
    assertValid(object && typeof object === 'object' && !Array.isArray(object), path);
    for (const field of fields) requireText(object[field], `${path}.${field}`);
  }

  function validate(file) {
    assertValid(file?.schemaVersion === 1, 'schemaVersion');
    assertValid(file.language === 'en' || file.language === 'ka', 'language');
    validateReportList(file.reports, 'reports');
    if (file.translations === undefined) return;

    requireFields(file.translations, 'translations', []);
    const otherLanguage = file.language === 'en' ? 'ka' : 'en';
    const path = `translations.${otherLanguage}`;
    assertValid(Object.keys(file.translations).length === 1, 'translations');
    const translated = file.translations[otherLanguage];
    validateReportList(translated, path);
    assertValid(translated.length === file.reports.length, path);
    translated.forEach((report, index) => {
      const original = file.reports[index];
      assertValid(report.participantName === original.participantName, `${path}[${index}].participantName`);
      for (const sign of signFields) {
        const missing = report.wrapped2026.cosmicProfile[sign] === null;
        const originalMissing = original.wrapped2026.cosmicProfile[sign] === null;
        assertValid(missing === originalMissing, `${path}[${index}].wrapped2026.cosmicProfile.${sign}`);
      }
    });
  }

  function validateReportList(reports, pathPrefix) {
    assertValid(Array.isArray(reports) && reports.length > 0, pathPrefix);
    reports.forEach((report, index) => {
      const path = `${pathPrefix}[${index}]`;
      requireFields(report, path, ['participantName']);
      const past = report.wrapped2026;
      const pastPath = `${path}.wrapped2026`;
      requireFields(past, pastPath, []);
      const profile = past.cosmicProfile;
      const profilePath = `${pastPath}.cosmicProfile`;
      requireFields(profile, profilePath, ['zodiacSystem', 'interpretation']);
      for (const sign of signFields) {
        if (profile[sign] !== null) requireText(profile[sign], `${profilePath}.${sign}`);
      }

      for (const section of ['personalDevelopment', 'definingMonth', 'underratedStrength', 'definingPlanet']) {
        requireFields(past[section], `${pastPath}.${section}`, ['headline', 'interpretation']);
      }
      assertValid(Array.isArray(past.threeWords) && past.threeWords.length === 3 && new Set(past.threeWords).size === 3, `${pastPath}.threeWords`);
      past.threeWords.forEach((word, number) => requireText(word, `${pastPath}.threeWords[${number}]`));

      const future = report.outlook2027;
      const futurePath = `${path}.outlook2027`;
      requireFields(future, futurePath, ['nextChapter', 'unexpectedInsight', 'word', 'finalThought']);
      requireFields(future.opportunityWindow, `${futurePath}.opportunityWindow`, ['headline', 'interpretation']);
      assertValid(Array.isArray(future.developments) && future.developments.length === 3, `${futurePath}.developments`);
      future.developments.forEach((item, number) => {
        requireFields(item, `${futurePath}.developments[${number}]`, ['area', 'headline', 'interpretation']);
      });
    });
  }

  function slidesFor(report, copy) {
    const { wrapped2026: past, outlook2027: future } = report;
    const profile = past.cosmicProfile;
    const signs = [
      [copy.sun, profile.sunSign],
      [copy.moon, profile.moonSign],
      [copy.rising, profile.risingSign],
    ].filter(([, value]) => value !== null);

    return [
      { year: 2026, headline: copy.profile, signs, system: profile.zodiacSystem, interpretation: profile.interpretation },
      { year: 2026, label: copy.development, ...past.personalDevelopment },
      { year: 2026, headline: copy.words, words: past.threeWords },
      { year: 2026, label: copy.month, ...past.definingMonth },
      { year: 2026, label: copy.strength, ...past.underratedStrength },
      { year: 2026, label: copy.planet, ...past.definingPlanet },
      { year: 2027, label: copy.chapter, headline: future.nextChapter },
      { year: 2027, headline: copy.developments, developments: future.developments },
      { year: 2027, label: copy.window, ...future.opportunityWindow },
      { year: 2027, headline: copy.unexpected, interpretation: future.unexpectedInsight },
      { year: 2027, label: copy.word, headline: future.word },
      { year: 2027, label: copy.final, headline: future.finalThought, note: copy.footer },
    ];
  }

  function el(tag, value, className) {
    const element = document.createElement(tag);
    if (value) element.textContent = value;
    if (className) element.className = className;
    return element;
  }

  function renderContent(slide, content) {
    content.replaceChildren();
    if (slide.signs?.length) {
      const list = el('dl', null, 'wrapped-signs');
      for (const [label, value] of slide.signs) {
        const group = el('div');
        group.append(el('dt', label), el('dd', value));
        list.append(group);
      }
      content.append(list, el('p', slide.system, 'wrapped-system'));
    }
    if (slide.words) {
      const list = el('ul', null, 'wrapped-words');
      for (const word of slide.words) list.append(el('li', word));
      content.append(list);
    }
    if (slide.developments) {
      const list = el('ul', null, 'wrapped-developments');
      for (const item of slide.developments) {
        const row = el('li');
        row.append(el('p', item.area, 'wrapped-area'), el('h3', item.headline), el('p', item.interpretation));
        list.append(row);
      }
      content.append(list);
    }
    if (slide.interpretation) content.append(el('p', slide.interpretation, 'wrapped-interpretation'));
    if (slide.note) content.append(el('small', slide.note, 'wrapped-note'));
    content.hidden = !content.childElementCount;
  }

  function setup(showScreen) {
    const screen = byId('wrapped');
    const card = byId('wrapped-card');
    const heading = byId('wrapped-heading');
    const content = byId('wrapped-content');
    const input = byId('wrapped-file');
    const selector = byId('wrapped-select');
    const previous = byId('wrapped-prev');
    const next = byId('wrapped-next');
    const errorOutput = byId('wrapped-error');
    const languageNote = byId('wrapped-language-note');
    const progress = byId('wrapped-progress');
    const count = byId('wrapped-count');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let data;
    let slides = [];
    let reportLanguage;
    let current = 0;
    let returnScreen = 'intro';
    let readRequest = 0;
    let importError;
    let transition;

    function updateChrome() {
      const copy = labels[document.documentElement.lang];
      count.textContent = `${current + 1} / ${slides.length}`;
      progress.setAttribute('aria-label', copy.slide(current + 1, slides.length));
      const message = importError ? copy[importError.type] : '';
      errorOutput.textContent = typeof message === 'function' ? message(importError.path) : message;
    }

    function setError(type, path) {
      importError = type ? { type, path } : null;
      updateChrome();
    }

    function render(focus = false) {
      const slide = slides[current];
      const copy = labels[reportLanguage];
      const label = byId('wrapped-label');
      card.lang = reportLanguage;
      card.dataset.year = slide.year;
      byId('wrapped-chapter').textContent = copy[`chapter${slide.year}`];
      label.textContent = slide.label || '';
      label.hidden = !slide.label;
      heading.textContent = slide.headline;
      renderContent(slide, content);
      progress.max = slides.length;
      progress.value = current + 1;
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
      updateChrome();
      if (focus) {
        transition?.cancel();
        if (!motion.matches && typeof card.firstElementChild.animate === 'function') {
          transition = card.firstElementChild.animate([
            { opacity: 0, transform: 'translateY(9px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ], { duration: 260, easing: 'ease-out' });
        }
        heading.focus({ preventScroll: true });
        screen.scrollIntoView({ block: 'nearest' });
      }
    }

    function showParticipant(index, { reset = true, focus = false } = {}) {
      const preference = document.documentElement.lang;
      const translated = data.translations?.[preference];
      const report = (translated || data.reports)[index];
      reportLanguage = translated ? preference : data.language;
      languageNote.hidden = preference === reportLanguage;
      languageNote.textContent = languageNote.hidden ? '' : labels[preference].missingTranslation;
      byId('wrapped-name').textContent = report.participantName;
      slides = slidesFor(report, labels[reportLanguage]);
      if (reset) current = 0;
      render(focus);
    }

    function navigate(direction) {
      const destination = current + direction;
      if (destination < 0 || destination >= slides.length) return;
      current = destination;
      render(true);
    }

    byId('wrapped-import').addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      const request = ++readRequest;
      let parsed;
      try {
        parsed = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      } catch {
        if (request === readRequest) setError('unreadable');
        return;
      }
      if (request !== readRequest) return;

      try {
        validate(parsed);
      } catch (error) {
        const wrongFile = Array.isArray(parsed) || parsed?.outputSchema || parsed?.birthDate;
        setError(wrongFile ? 'wrongFile' : 'invalid', error.message);
        return;
      }

      if (screen.hidden) returnScreen = document.querySelector('.screen:not([hidden])').id;
      data = parsed;
      selector.replaceChildren();
      const usedNames = new Map();
      for (const [index, report] of data.reports.entries()) {
        const use = (usedNames.get(report.participantName) || 0) + 1;
        usedNames.set(report.participantName, use);
        const name = use === 1 ? report.participantName : `${report.participantName} (${use})`;
        selector.add(new Option(name, String(index)));
      }
      const multiple = data.reports.length > 1;
      byId('wrapped-participants').hidden = !multiple;
      byId('wrapped-name').hidden = multiple;
      setError();
      showParticipant(0);
      showScreen('wrapped', 'wrapped-heading');
    });

    selector.addEventListener('change', () => showParticipant(Number(selector.value), { focus: true }));
    previous.addEventListener('click', () => navigate(-1));
    next.addEventListener('click', () => navigate(1));
    screen.addEventListener('keydown', (event) => {
      if (event.target.closest('select') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    byId('wrapped-close').addEventListener('click', () => {
      ++readRequest;
      transition?.cancel();
      const focus = { intro: 'begin', details: 'details-title', working: 'working-title' };
      showScreen(returnScreen, focus[returnScreen]);
    });
    document.addEventListener('astro:languagechange', () => {
      if (screen.hidden) updateChrome();
      else showParticipant(Number(selector.value), { reset: false });
    });
  }

  return { setup };
})();
