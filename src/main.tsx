import { render } from 'preact';
import { App } from './app';
import { watchUpdates } from './services/update';
import { mixWithMusic, unlockOnTouch, watchScreenLock } from './services/wakeAndSound';
import { active } from './stores/session';
import './styles/global.css';

mixWithMusic();
watchScreenLock();
unlockOnTouch(() => active.value !== null);

const host = document.getElementById('app');
if (host) render(<App />, host);

watchUpdates();
