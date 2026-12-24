import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import '@/zapkart/styles';
import './site.css';
import { opensStart } from './start/seen';

const { default: Page } = await (opensStart() ? import('./start/StartPage') : import('./App'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
