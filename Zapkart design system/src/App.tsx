import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router';
import { Spinner } from '@/zapkart';
import Overview from './docs/pages/Overview';
import TemplateView from './docs/pages/TemplateView';

// Docs pages load on first visit; the overview and template routes stay in the main bundle.
const Foundations = lazy(() => import('./docs/pages/Foundations'));
const ComponentsPage = lazy(() => import('./docs/pages/ComponentsPage'));
const ClinicalPage = lazy(() => import('./docs/pages/ClinicalPage'));
const TemplatesPage = lazy(() => import('./docs/pages/TemplatesPage'));
const ComponentDoc = lazy(() => import('./docs/pages/ComponentsPage').then((m) => ({ default: m.ComponentDoc })));
const ClinicalDoc = lazy(() => import('./docs/pages/ClinicalPage').then((m) => ({ default: m.ClinicalDoc })));

const fallback = (
  <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
    <Spinner size="lg" />
  </div>
);

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={fallback}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/foundations" element={<Foundations />} />
          <Route path="/components" element={<ComponentsPage />} />
          <Route path="/components/:id" element={<ComponentDoc />} />
          <Route path="/clinical" element={<ClinicalPage />} />
          <Route path="/clinical/:id" element={<ClinicalDoc />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/templates/:id" element={<TemplateView />} />
          <Route path="*" element={<Overview />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
