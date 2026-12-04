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
  CARRIERS_BY_COUNTRY,
  DEFAULT_SELECTION,
  MODELS_BY_BRAND,
  POPULAR_CARRIERS,
  type PhoneSelection,
} from '../data';
import { useI18n } from '../i18n';
import heroAvif560 from '../assets/hero-photo-560.avif';
import heroAvif840 from '../assets/hero-photo-840.avif';
import heroWebp560 from '../assets/hero-photo-560.webp';
import heroWebp840 from '../assets/hero-photo-840.webp';
import step1Art from '../assets/step-1.svg';
import step2Art from '../assets/step-2.svg';
import step3Art from '../assets/step-3.svg';

const STEP_ART = [step1Art, step2Art, step3Art];

// GIF transparente de 1×1: en móvil sustituye a la foto para no descargarla.
const BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
// La foto ocupa como mucho 480 px de ancho en la columna izquierda.
const HERO_SIZES = '(min-width: 1200px) 480px, 40vw';

const { Title, Paragraph, Text } = Typography;

const TRUST_ICONS = [<LockOutlined />, <RollbackOutlined />, <MobileOutlined />, <CustomerServiceOutlined />];

const scrollToCalculator = () => document.getElementById('liberar')?.scrollIntoView({ behavior: 'smooth' });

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
  const { t, label } = useI18n();
  const h = t.home;
  const [selection, setSelection] = useState<PhoneSelection>(DEFAULT_SELECTION);

  const pickBrand = (brand: string) => {
    const known = MODELS_BY_BRAND[brand] ? brand : 'Otra';
    setSelection({ ...selection, brand: known, model: MODELS_BY_BRAND[known][0] });
    scrollToCalculator();
  };

  const pickCarrier = (country: string, carrier: string) => {
    const list = CARRIERS_BY_COUNTRY[country];
    setSelection({ ...selection, country, carrier: list.includes(carrier) ? carrier : list[0] });
    scrollToCalculator();
  };

  const reviews = [1, 2, 3].map(() => ({ name: t.ph.name, country: t.ph.country, text: t.ph.reviewText, rating: 5 }));

  return (
    <>
      {/* Hero + calculadora */}
      <section className="hero anchor-target" id="inicio">
        <div className="container">
          <Row gutter={[48, 40]} align="middle">
            <Col xs={24} lg={12}>
              <Flex vertical gap={24}>
                <span className="badge" style={{ alignSelf: 'flex-start' }}>
                  {h.badge}
                </span>
                <h1>{h.title}</h1>
                <Paragraph style={{ fontSize: '1.125rem', color: '#475569', margin: 0, maxWidth: 520 }}>{h.lead}</Paragraph>
                <ul className="check-list">
                  <li>
                    <CheckOutlined style={{ color: '#1D4ED8' }} />
                    {h.validFor(t.ph.count, t.ph.count)}
                  </li>
                  <li>
                    <CheckOutlined style={{ color: '#1D4ED8' }} />
                    {h.deliveryTime}: {t.ph.delivery}
                  </li>
                  <li>
                    <CheckOutlined style={{ color: '#1D4ED8' }} />
                    {h.refund}: {t.ph.refund}
                  </li>
                </ul>
                {/* Foto principal: solo en pantallas grandes (en móvil no se descarga). */}
                <picture>
                  <source media="(max-width: 991px)" srcSet={BLANK_PIXEL} />
                  {import.meta.env.VITE_DEMO !== '1' && (
                    <source type="image/avif" srcSet={`${heroAvif560} 560w, ${heroAvif840} 840w`} sizes={HERO_SIZES} />
                  )}
                  <source type="image/webp" srcSet={`${heroWebp560} 560w, ${heroWebp840} 840w`} sizes={HERO_SIZES} />
                  <img
                    src={heroWebp840}
                    alt={h.heroAlt}
                    width={840}
                    height={720}
                    className="hero-photo"
                    fetchPriority="high"
                    decoding="async"
                  />
                </picture>
              </Flex>
            </Col>
            <Col xs={24} lg={12} className="anchor-target">
              <PriceCalculator value={selection} onChange={setSelection} />
            </Col>
          </Row>
        </div>
      </section>

      {/* Franja de confianza */}
      <section aria-label={h.trustLabel} className="section-white">
        <div className="container" style={{ padding: '28px 24px' }}>
          <Row gutter={[24, 24]}>
            {h.trust.map((item, i) => (
              <Col key={item.title} xs={24} sm={12} lg={6}>
                <div className="trust-item">
                  {TRUST_ICONS[i]}
                  <Flex vertical>
                    <Text strong>{item.title}</Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {item.text}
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
          <SectionTitle>{h.howTitle}</SectionTitle>
          <Row gutter={[24, 24]}>
            {h.steps.map((s, i) => (
              <Col key={s.title} xs={24} md={8}>
                <Card style={{ height: '100%' }} styles={{ body: { padding: 28 } }}>
                  <Flex vertical gap={14}>
                    <img src={STEP_ART[i]} alt="" width={160} height={120} className="step-art" loading="lazy" decoding="async" />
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
          <SectionTitle>{h.brandsTitle}</SectionTitle>
          <Row gutter={[16, 16]}>
            {BRAND_CARDS.map((b) => (
              <Col key={b} xs={12} sm={8} md={6} lg={3}>
                <button type="button" className="brand-card" onClick={() => pickBrand(b)}>
                  <Text strong style={{ fontSize: 17 }}>
                    {b}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {h.unlockBrand(b)}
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
          <SectionTitle>{h.carriersTitle}</SectionTitle>
          <Row gutter={[24, 24]}>
            {POPULAR_CARRIERS.map((g) => (
              <Col key={g.country} xs={24} md={8}>
                <Card title={label(g.country)} style={{ height: '100%' }}>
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
          <SectionTitle extra={<Text style={{ color: '#CBD5E1' }}>{h.reviewsSummary(t.ph.rating, t.ph.reviewCount)}</Text>}>
            {h.reviewsTitle}
          </SectionTitle>
          <Row gutter={[24, 24]}>
            {reviews.map((r, i) => (
              <Col key={i} xs={24} md={8}>
                <figure className="review-card">
                  <Rate disabled defaultValue={r.rating} aria-label={h.rating(r.rating)} />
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
            {h.faqTitle}
          </Title>
          <Collapse
            size="large"
            expandIconPlacement="end"
            style={{ background: '#fff' }}
            items={h.faqs.map((f, i) => ({
              key: i,
              label: <Text strong>{f.q}</Text>,
              children: (
                <Paragraph type="secondary" style={{ margin: 0 }}>
                  {f.a}
                </Paragraph>
              ),
            }))}
          />
        </div>
      </section>

      {/* Llamada final */}
      <section className="container" style={{ paddingBottom: 88 }}>
        <div className="cta-band">
          <Flex vertical gap={8} style={{ flex: '1 1 400px' }}>
            <Title level={2} style={{ margin: 0, color: '#fff', fontSize: '2rem' }}>
              {h.ctaTitle}
            </Title>
            <Text style={{ color: '#DBEAFE', fontSize: '1.0625rem' }}>{h.ctaText}</Text>
          </Flex>
          <Button size="large" style={{ height: 52, padding: '0 28px', fontWeight: 600, color: '#1D4ED8' }} onClick={scrollToCalculator}>
            {h.ctaButton}
          </Button>
        </div>
      </section>
    </>
  );
}
