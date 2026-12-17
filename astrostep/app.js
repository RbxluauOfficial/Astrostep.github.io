'use strict';

const storageKey = 'astro-step.birth-details';
const form = document.querySelector('#birth-form');
const management = document.querySelector('#management');
const screens = [...document.querySelectorAll('.screen')];
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let entries = readEntries();
let animationFrame = 0;

function readEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveEntry(entry) {
  entries.push(entry);
  try {
    localStorage.setItem(storageKey, JSON.stringify(entries));
  } catch {
    // Keep the download available for this visit if storage is inaccessible.
  }
}

function showScreen(id, focusId) {
  for (const screen of screens) screen.hidden = screen.id !== id;
  management.open = false;
  updateIllustration();
  window.scrollTo(0, 0);
  document.getElementById(focusId).focus({ preventScroll: true });
}

function updateIllustration() {
  cancelAnimationFrame(animationFrame);

  if (!document.getElementById('intro').hidden) {
    astroIllustration.drawLogo(document.getElementById('logo'));
  }

  if (document.getElementById('working').hidden) return;

  const canvas = document.getElementById('journey');
  if (motion.matches) {
    astroIllustration.drawJourney(canvas, .46, false);
    return;
  }

  const startingTime = performance.now();
  function animate(now) {
    const progress = ((now - startingTime) % 9600) / 9600;
    astroIllustration.drawJourney(canvas, progress, true);
    animationFrame = requestAnimationFrame(animate);
  }
  animationFrame = requestAnimationFrame(animate);
}

document.getElementById('begin').addEventListener('click', () => showScreen('details', 'details-title'));
document.getElementById('back').addEventListener('click', () => showScreen('intro', 'begin'));
document.getElementById('reset').addEventListener('click', () => showScreen('intro', 'begin'));

const nameField = document.getElementById('name');
nameField.addEventListener('input', () => nameField.setCustomValidity(''));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  nameField.setCustomValidity(nameField.value.trim() ? '' : astroLanguage.requiredText());
  if (!form.reportValidity()) return;

  const details = Object.fromEntries(new FormData(form));
  details.name = details.name.trim();
  details.birthTime = details.birthTime || null;
  details.birthLocation = details.birthLocation.trim() || 'Tbilisi, Georgia';
  saveEntry(details);
  form.reset();
  showScreen('working', 'working-title');
});

document.getElementById('download').addEventListener('click', () => {
  const file = new Blob([JSON.stringify(entries, null, 2) + '\n'], { type: 'application/json' });
  const fileUrl = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = 'astro-step-birth-details.json';
  document.body.append(link);
  link.click();
  link.remove();
  // Safari can begin saving after this click handler returns.
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 30000);
});

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) entries = readEntries();
});
window.addEventListener('resize', () => {
  if (!document.getElementById('intro').hidden) astroIllustration.drawLogo(document.getElementById('logo'));
});
motion.addEventListener('change', updateIllustration);
astroWrapped.setup(showScreen);
updateIllustration();
