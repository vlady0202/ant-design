import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { App, Button, Col, Dropdown, Form, Input, Modal, Row, Space } from 'antd';
import { GlobalOutlined, LockOutlined } from '@ant-design/icons';
import { BRAND_NAME } from '../data';
import { IS_DEMO } from '../api';
import { stripLang, useDocumentLang, useI18n, withLang, type Lang } from '../i18n';

const LANGUAGES: { key: Lang; label: string }[] = [
  { key: 'es', label: 'Español' },
  { key: 'en', label: 'English' },
];

/** Desplaza a la sección indicada en el hash (#marcas, #ayuda…) al navegar. */
function useScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [pathname, hash]);
}

function OrderLookup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { message } = App.useApp();
  const { t } = useI18n();
  const [form] = Form.useForm();
  return (
    <Modal
      title={t.lookup.title}
      open={open}
      onCancel={onClose}
      okText={t.lookup.ok}
      cancelText={t.lookup.cancel}
      onOk={() =>
        form.validateFields().then(() => {
          // TODO: conectar con el backend de pedidos.
          message.info(t.lookup.pending);
          onClose();
        })
      }
    >
      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item name="order" label={t.lookup.order} rules={[{ required: true, message: t.lookup.orderRequired }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label={t.lookup.email} rules={[{ required: true, type: 'email', message: t.lookup.emailInvalid }]}>
          <Input type="email" autoComplete="email" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default function Layout() {
  useScrollToHash();
  useDocumentLang();
  const { lang, t, to } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [lookupOpen, setLookupOpen] = useState(false);

  // Cambia de idioma quedándose en la misma página (y con los mismos parámetros).
  const switchLang = (next: Lang) => {
    if (next === lang) return;
    navigate(withLang(stripLang(location.pathname), next) + location.search + location.hash);
  };

  const nav = [
    { to: '/#liberar', label: t.header.nav.unlock },
    { to: '/#marcas', label: t.header.nav.brands },
    { to: '/#como', label: t.header.nav.how },
    { to: '/#opiniones', label: t.header.nav.reviews },
    { to: '/#ayuda', label: t.header.nav.help },
  ];

  return (
    <>
      {IS_DEMO && (
        <div role="note" style={{ background: '#FEF3C7', color: '#78350F', fontSize: 13, textAlign: 'center', padding: '8px 16px' }}>
          {t.demo}
        </div>
      )}
      <div className="topbar">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', justifyContent: 'space-between' }}>
          <span>{t.header.topbar}</span>
          <span>
            {t.header.questions} <Link to={to('/#ayuda')}>{t.header.writeUs}</Link>
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header-inner">
          <Link to={to('/')} className="logo">
            <span className="logo-mark">
              <LockOutlined />
            </span>
            {BRAND_NAME}
          </Link>
          <nav aria-label={t.header.navLabel} className="main-nav">
            {nav.map((item) => (
              <Link key={item.to} to={to(item.to)}>
                {item.label}
              </Link>
            ))}
          </nav>
          <Space>
            <Dropdown
              menu={{
                items: LANGUAGES,
                selectable: true,
                selectedKeys: [lang],
                onClick: ({ key }) => switchLang(key as Lang),
              }}
            >
              <Button icon={<GlobalOutlined />} aria-label={`${lang.toUpperCase()} · ${t.header.language}`}>
                {lang.toUpperCase()}
              </Button>
            </Dropdown>
            <Button type="primary" ghost onClick={() => setLookupOpen(true)}>
              {t.header.myOrder}
            </Button>
          </Space>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <Row gutter={[32, 32]}>
            <Col xs={24} sm={12} md={6}>
              <div className="logo" style={{ fontSize: 20, marginBottom: 12 }}>
                {BRAND_NAME}
              </div>
              <p style={{ margin: 0, color: '#475569', fontSize: 14, lineHeight: 1.6 }}>
                {t.footer.tagline} {t.ph.address}
              </p>
            </Col>
            <FooterColumn
              title={t.footer.services}
              links={[
                { to: to('/#liberar'), label: t.footer.unlock },
                { to: to('/#marcas'), label: t.footer.byBrand },
                { to: to('/pedido'), label: t.footer.checkImei },
              ]}
            />
            <FooterColumn
              title={t.footer.help}
              links={[
                { to: to('/#ayuda'), label: t.footer.faq },
                { to: to('/#ayuda'), label: t.footer.contact },
              ]}
            />
            <FooterColumn
              title={t.footer.legal}
              links={[
                { to: to('/'), label: t.footer.legalNotice },
                { to: to('/'), label: t.footer.privacy },
                { to: to('/'), label: t.footer.terms },
              ]}
            />
          </Row>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {BRAND_NAME} · {t.ph.company}
            </span>
            <span>Visa · Mastercard · PayPal · {t.ph.otherMethods}</span>
          </div>
        </div>
      </footer>

      <OrderLookup open={lookupOpen} onClose={() => setLookupOpen(false)} />
    </>
  );
}

function FooterColumn({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <Col xs={24} sm={12} md={6}>
      <nav aria-label={title} style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
        <strong style={{ fontSize: 15 }}>{title}</strong>
        {links.map((l) => (
          <Link key={l.label} to={l.to}>
            {l.label}
          </Link>
        ))}
      </nav>
    </Col>
  );
}
