import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/zapkart/styles';
import './docs/docs.css';
import { ZapKartProvider } from '@/zapkart';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ZapKartProvider>
      <App />
    </ZapKartProvider>
  </StrictMode>,
);
