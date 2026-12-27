import { render } from 'preact';
import { App } from './app';
import { watchUpdates } from './services/update';
import './styles/global.css';

const host = document.getElementById('app');
if (host) render(<App />, host);

watchUpdates();
