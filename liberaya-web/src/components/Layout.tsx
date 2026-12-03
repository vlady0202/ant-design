import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { App, Button, Col, Dropdown, Form, Input, Modal, Row, Space } from 'antd';
import { GlobalOutlined, LockOutlined } from '@ant-design/icons';
import { BRAND_NAME, PLACEHOLDER } from '../data';

const NAV = [
  { to: '/#liberar', label: 'Liberar móvil' },
  { to: '/#marcas', label: 'Marcas' },
  { to: '/#como', label: 'Cómo funciona' },
  { to: '/#opiniones', label: 'Opiniones' },
  { to: '/#ayuda', label: 'Ayuda' },
];

const LANGUAGES = [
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
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ behavior: 'smooth' });
  }, [pathname, hash]);
}

function OrderLookup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  return (
    <Modal
      title="Consultar mi pedido"
      open={open}
      onCancel={onClose}
      okText="Consultar"
      cancelText="Cancelar"
      onOk={() =>
        form.validateFields().then(() => {
          // TODO: conectar con el backend de pedidos.
          message.info('Consulta de pedidos pendiente de conectar con el sistema de pedidos.');
          onClose();
        })
      }
    >
      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item name="order" label="Nº de pedido" rules={[{ required: true, message: 'Introduce tu número de pedido' }]}>
          <Input />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: 'email', message: 'Introduce un email válido' }]}
        >
          <Input type="email" autoComplete="email" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default function Layout() {
  useScrollToHash();
  const [lang, setLang] = useState('es');
  const [lookupOpen, setLookupOpen] = useState(false);

  return (
    <>
      <div className="topbar">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', justifyContent: 'space-between' }}>
          <span>Pago seguro · Atención en español · Envío del código por email</span>
          <span>
            ¿Dudas? <Link to="/#ayuda">Escríbenos</Link>
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header-inner">
          <Link to="/" className="logo">
            <span className="logo-mark">
              <LockOutlined />
            </span>
            {BRAND_NAME}
          </Link>
          <nav aria-label="Principal" className="main-nav">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </nav>
          <Space>
            <Dropdown
              menu={{ items: LANGUAGES, selectable: true, selectedKeys: [lang], onClick: ({ key }) => setLang(key) }}
            >
              <Button icon={<GlobalOutlined />} aria-label="Cambiar idioma">
                {lang.toUpperCase()}
              </Button>
            </Dropdown>
            <Button type="primary" ghost onClick={() => setLookupOpen(true)}>
              Mi pedido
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
                Liberación de móviles por IMEI. {PLACEHOLDER.address}
              </p>
            </Col>
            <FooterColumn
              title="Servicios"
              links={[
                { to: '/#liberar', label: 'Liberar móvil' },
                { to: '/#marcas', label: 'Liberar por marca' },
                { to: '/pedido', label: 'Comprobar IMEI' },
              ]}
            />
            <FooterColumn
              title="Ayuda"
              links={[
                { to: '/#ayuda', label: 'Preguntas frecuentes' },
                { to: '/#ayuda', label: 'Contacto' },
              ]}
            />
            <FooterColumn
              title="Legal"
              links={[
                { to: '/', label: 'Aviso legal' },
                { to: '/', label: 'Privacidad y cookies' },
                { to: '/', label: 'Condiciones de venta' },
              ]}
            />
          </Row>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {BRAND_NAME} · {PLACEHOLDER.company}
            </span>
            <span>Visa · Mastercard · PayPal · [OTROS]</span>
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
