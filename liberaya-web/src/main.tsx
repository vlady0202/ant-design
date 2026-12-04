import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';
import { App as AntApp, ConfigProvider, Spin } from 'antd';
import esES from 'antd/locale/es_ES';
import enGB from 'antd/locale/en_GB';
import Layout from './components/Layout';
import Home from './pages/Home';
import { useI18n } from './i18n';
// Fuentes servidas desde la propia web (sin peticiones a Google Fonts).
import '@fontsource-variable/inter/index.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import './styles.css';

// Las páginas de pedido se descargan solo cuando se visitan.
const Order = lazy(() => import('./pages/Order'));
const Confirmation = lazy(() => import('./pages/Confirmation'));

const pageFallback = (
  <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Spin size="large" />
  </div>
);

const theme = {
  token: {
    colorPrimary: '#1D4ED8',
    colorLink: '#1D4ED8',
    colorText: '#0F172A',
    colorTextSecondary: '#475569',
    // Grises con contraste suficiente (≥ 4,5:1) sobre blanco y sobre el fondo gris.
    colorTextDescription: '#475569',
    colorTextTertiary: '#475569',
    colorTextPlaceholder: '#64748B',
    colorBgLayout: '#F6F7F9',
    borderRadius: 10,
    fontFamily: "'Inter Variable', Inter, system-ui, -apple-system, sans-serif",
    controlHeight: 44,
  },
};

const pages = (
  <>
    <Route index element={<Home />} />
    <Route
      path="pedido"
      element={
        <Suspense fallback={pageFallback}>
          <Order />
        </Suspense>
      }
    />
    <Route
      path="pedido/confirmado"
      element={
        <Suspense fallback={pageFallback}>
          <Confirmation />
        </Suspense>
      }
    />
  </>
);

/** Español en /, inglés en /en (mismas páginas). */
function LocalizedApp() {
  const { lang } = useI18n();
  return (
    <ConfigProvider locale={lang === 'en' ? enGB : esES} theme={theme}>
      <AntApp>
        <Routes>
          <Route path="en" element={<Layout />}>
            {pages}
          </Route>
          <Route element={<Layout />}>{pages}</Route>
        </Routes>
      </AntApp>
    </ConfigProvider>
  );
}

// La demo se publica dentro de un marco sin servidor: navega en memoria.
const Router = import.meta.env.VITE_DEMO === '1' ? MemoryRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <LocalizedApp />
    </Router>
  </StrictMode>,
);
