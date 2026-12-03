import { useState } from 'react';
import { Button, Card, Col, Collapse, Flex, Rate, Row, Tag, Typography } from 'antd';
import {
  CheckOutlined,
  CustomerServiceOutlined,
  LockOutlined,
  MobileOutlined,
  RollbackOutlined,
} from '@ant-design/icons';
import PriceCalculator from '../components/PriceCalculator';
import {
  BRAND_CARDS,
  DEFAULT_SELECTION,
  FAQS,
  MODELS_BY_BRAND,
  PLACEHOLDER,
  POPULAR_CARRIERS,
  REVIEWS,
  CARRIERS_BY_COUNTRY,
  type PhoneSelection,
} from '../data';

const { Title, Paragraph, Text } = Typography;

const TRUST = [
  { icon: <LockOutlined />, title: 'Pago seguro', text: 'Tarjeta, PayPal, [OTROS]' },
  { icon: <RollbackOutlined />, title: 'Garantía de devolución', text: PLACEHOLDER.refund },
  { icon: <MobileOutlined />, title: 'Por IMEI, a distancia', text: 'No hace falta enviar el móvil' },
  { icon: <CustomerServiceOutlined />, title: 'Soporte en español', text: `Email y chat · ${PLACEHOLDER.supportHours}` },
];

const STEPS = [
  { title: 'Elige tu móvil', text: 'Indica marca, modelo, país y operador al que está bloqueado.' },
  { title: 'Introduce el IMEI y paga', text: 'Marca *#06# en el teléfono para ver tu IMEI. Pago seguro en un solo paso.' },
  { title: 'Recibe el código', text: 'Te llega por email con las instrucciones. Sigue el estado en «Mi pedido».' },
];

function SectionTitle({ children, extra }: { children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <Flex wrap justify="space-between" align="flex-end" gap={16} style={{ marginBottom: 32 }}>
      <Title level={2} style={{ margin: 0, fontSize: '2.25rem', color: 'inherit' }}>
        {children}
      </Title>
      {extra}
    </Flex>
  );
}

export default function Home() {
  const [selection, setSelection] = useState<PhoneSelection>(DEFAULT_SELECTION);

  const pickBrand = (brand: string) => {
    const known = MODELS_BY_BRAND[brand] ? brand : 'Otra';
    setSelection({ ...selection, brand: known, model: MODELS_BY_BRAND[known][0] });
    document.getElementById('liberar')?.scrollIntoView({ behavior: 'smooth' });
  };

  const pickCarrier = (country: string, carrier: string) => {
    const list = CARRIERS_BY_COUNTRY[country];
    setSelection({ ...selection, country, carrier: list.includes(carrier) ? carrier : list[0] });
    document.getElementById('liberar')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Hero + calculadora */}
      <section className="hero anchor-target" id="inicio">
        <div className="container">
          <Row gutter={[48, 40]} align="middle">
            <Col xs={24} lg={12}>
              <Flex vertical gap={24}>
                <span className="badge" style={{ alignSelf: 'flex-start' }}>
                  Liberación por IMEI · Sin abrir el móvil
                </span>
                <h1>Libera tu móvil y úsalo con cualquier operador</h1>
                <Paragraph style={{ fontSize: '1.125rem', color: '#475569', margin: 0, maxWidth: 520 }}>
                  Elige tu marca, modelo y operador de origen. Te enviamos el código o las instrucciones de
                  liberación por email, paso a paso.
                </Paragraph>
                <ul className="check-list">
                  <li>
                    <CheckOutlined style={{ color: '#1D4ED8' }} />
                    Válido para {PLACEHOLDER.brandCount} marcas y {PLACEHOLDER.carrierCount} operadores
                  </li>
                  <li>
                    <CheckOutlined style={{ color: '#1D4ED8' }} />
                    Plazo de entrega: {PLACEHOLDER.delivery}
                  </li>
                  <li>
                    <CheckOutlined style={{ color: '#1D4ED8' }} />
                    Garantía de devolución: {PLACEHOLDER.refund}
                  </li>
                </ul>
              </Flex>
            </Col>
            <Col xs={24} lg={12} className="anchor-target">
              <PriceCalculator value={selection} onChange={setSelection} />
            </Col>
          </Row>
        </div>
      </section>

      {/* Franja de confianza */}
      <section aria-label="Por qué elegirnos" className="section-white">
        <div className="container" style={{ padding: '28px 24px' }}>
          <Row gutter={[24, 24]}>
            {TRUST.map((t) => (
              <Col key={t.title} xs={24} sm={12} lg={6}>
                <div className="trust-item">
                  {t.icon}
                  <Flex vertical>
                    <Text strong>{t.title}</Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {t.text}
                    </Text>
                  </Flex>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como" className="section anchor-target">
        <div className="container">
          <SectionTitle>Cómo funciona</SectionTitle>
          <Row gutter={[24, 24]}>
            {STEPS.map((s, i) => (
              <Col key={s.title} xs={24} md={8}>
                <Card style={{ height: '100%' }} styles={{ body: { padding: 28 } }}>
                  <Flex vertical gap={14}>
                    <span className="step-number">{i + 1}</span>
                    <Title level={3} style={{ margin: 0, fontSize: '1.25rem' }}>
                      {s.title}
                    </Title>
                    <Paragraph type="secondary" style={{ margin: 0 }}>
                      {s.text}
                    </Paragraph>
                  </Flex>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Marcas */}
      <section id="marcas" className="section section-white anchor-target">
        <div className="container">
          <SectionTitle>Libera por marca</SectionTitle>
          <Row gutter={[16, 16]}>
            {BRAND_CARDS.map((b) => (
              <Col key={b} xs={12} sm={8} md={6} lg={3}>
                <button type="button" className="brand-card" onClick={() => pickBrand(b)}>
                  <Text strong style={{ fontSize: 17 }}>
                    {b}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Liberar {b}
                  </Text>
                </button>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Operadores */}
      <section className="section">
        <div className="container">
          <SectionTitle>Operadores más buscados</SectionTitle>
          <Row gutter={[24, 24]}>
            {POPULAR_CARRIERS.map((g) => (
              <Col key={g.country} xs={24} md={8}>
                <Card title={g.country} style={{ height: '100%' }}>
                  <Flex wrap gap={8}>
                    {g.items.map((op) => (
                      <Tag.CheckableTag
                        key={op}
                        checked={false}
                        onChange={() => pickCarrier(g.country, op)}
                        style={{ background: '#EFF4FF', color: '#1E3A8A', padding: '6px 12px', borderRadius: 999, fontSize: 14 }}
                      >
                        {op}
                      </Tag.CheckableTag>
                    ))}
                  </Flex>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Opiniones */}
      <section id="opiniones" className="section reviews anchor-target">
        <div className="container">
          <SectionTitle
            extra={
              <Text style={{ color: '#CBD5E1' }}>
                {PLACEHOLDER.rating} / 5 · {PLACEHOLDER.reviewCount} opiniones verificadas
              </Text>
            }
          >
            Lo que dicen nuestros clientes
          </SectionTitle>
          <Row gutter={[24, 24]}>
            {REVIEWS.map((r, i) => (
              <Col key={i} xs={24} md={8}>
                <figure className="review-card">
                  <Rate disabled defaultValue={r.rating} aria-label={`Valoración: ${r.rating} de 5`} />
                  <blockquote style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: '#E2E8F0' }}>{r.text}</blockquote>
                  <figcaption style={{ fontSize: 14, color: '#CBD5E1' }}>
                    {r.name} · {r.country}
                  </figcaption>
                </figure>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section id="ayuda" className="section anchor-target">
        <div className="container" style={{ maxWidth: 880 }}>
          <Title level={2} style={{ textAlign: 'center', fontSize: '2.25rem', marginTop: 0, marginBottom: 28 }}>
            Preguntas frecuentes
          </Title>
          <Collapse
            size="large"
            expandIconPlacement="end"
            style={{ background: '#fff' }}
            items={FAQS.map((f, i) => ({ key: i, label: <Text strong>{f.q}</Text>, children: <Paragraph type="secondary" style={{ margin: 0 }}>{f.a}</Paragraph> }))}
          />
        </div>
      </section>

      {/* Llamada final */}
      <section className="container" style={{ paddingBottom: 88 }}>
        <div className="cta-band">
          <Flex vertical gap={8} style={{ flex: '1 1 400px' }}>
            <Title level={2} style={{ margin: 0, color: '#fff', fontSize: '2rem' }}>
              ¿Listo para liberar tu móvil?
            </Title>
            <Text style={{ color: '#DBEAFE', fontSize: '1.0625rem' }}>Calcula el precio en menos de un minuto.</Text>
          </Flex>
          <Button
            size="large"
            style={{ height: 52, padding: '0 28px', fontWeight: 600, color: '#1D4ED8' }}
            onClick={() => document.getElementById('liberar')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Empezar ahora
          </Button>
        </div>
      </section>
    </>
  );
}
