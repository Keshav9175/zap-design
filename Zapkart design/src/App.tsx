import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { ZapKartProvider } from '@/zapkart';
import { StoreLayout } from './layout/StoreLayout';
import { HomePage } from './pages/HomePage';
import { NextUpPage } from './pages/NextUpPage';
import { ProductPage } from './pages/ProductPage';
import { ShopProvider } from './state/ShopProvider';

const PreviewPage = lazy(() => import('./pages/PreviewPage').then((m) => ({ default: m.PreviewPage })));

export default function App() {
  return (
    <ZapKartProvider defaultTheme="light">
      <ShopProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<StoreLayout />}>
              <Route index element={<HomePage />} />
              <Route path="product/:id" element={<ProductPage />} />
              <Route path="*" element={<NextUpPage />} />
            </Route>
            <Route path="/preview" element={<Suspense fallback={null}><PreviewPage /></Suspense>} />
          </Routes>
        </BrowserRouter>
      </ShopProvider>
    </ZapKartProvider>
  );
}
