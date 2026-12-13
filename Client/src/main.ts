import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

const MIN_SPLASH_MS = 700;

function hideSplash() {
  const el = document.getElementById('initial-splash');
  if (!el) return;

  const wait = Math.max(0, MIN_SPLASH_MS - performance.now());
  setTimeout(() => {
    el.classList.add('hide'); // fade out (see index.html)
    el.addEventListener('transitionend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 800); // safety: remove even if the transition event doesn't fire
  }, wait);
}

bootstrapApplication(App, appConfig)
  .then(hideSplash)
  .catch((err) => {
    console.error(err);
    hideSplash();
  });
