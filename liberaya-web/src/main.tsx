import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { App as AntApp, ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';
import Layout from './components/Layout';
import Home from './pages/Home';
import Order from './pages/Order';
import Confirmation from './pages/Confirmation';
import './styles.css';

const theme = {
  token: {
    colorPrimary: '#1D4ED8',
    colorLink: '#1D4ED8',
    colorText: '#0F172A',
    colorTextSecondary: '#475569',
    colorBgLayout: '#F6F7F9',
    borderRadius: 10,
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    controlHeight: 44,
  },
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={esES} theme={theme}>
      <AntApp>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="pedido" element={<Order />} />
              <Route path="pedido/confirmado" element={<Confirmation />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
);
