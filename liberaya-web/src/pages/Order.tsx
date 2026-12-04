import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, App, Button, Card, Checkbox, Col, Descriptions, Divider, Form, Input, Row, Steps, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { isValidImei } from '../data';
import { IS_DEMO, createCheckout, selectionFromParams, usePrice } from '../api';
import { useI18n } from '../i18n';
import PriceTag from '../components/PriceTag';

const { Title, Text, Paragraph } = Typography;

interface OrderForm {
  imei: string;
  name: string;
  email: string;
  terms: boolean;
}

export default function Order() {
  const { lang, t, to, label } = useI18n();
  const o = t.order;
  const [params] = useSearchParams();
  const selection = selectionFromParams(params);
  const cancelled = params.get('cancelado') === '1';
  const priceState = usePrice(selection, lang);
  const { message } = App.useApp();
  const [form] = Form.useForm<OrderForm>();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: OrderForm) => {
    setSubmitting(true);
    try {
      const { url } = await createCheckout({ selection, imei: values.imei, name: values.name, email: values.email, lang });
      if (IS_DEMO) {
        // Demo: sin Stripe, se simula un pago correcto.
        navigate(to('/pedido/confirmado?session_id=cs_demo'));
        return;
      }
      // Redirige a la página de pago segura de Stripe.
      window.location.assign(url);
    } catch (e) {
      message.error((e as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 1100, padding: '40px 24px 80px' }}>
      <Steps current={1} style={{ marginBottom: 28 }} items={t.steps.map((title) => ({ title }))} />

      {cancelled && (
        <Alert type="warning" showIcon closable style={{ marginBottom: 24 }} title={o.cancelledTitle} description={o.cancelledText} />
      )}

      <Form<OrderForm> form={form} layout="vertical" requiredMark={false} onFinish={onFinish} scrollToFirstError>
        <Row gutter={[28, 28]} align="top">
          <Col xs={24} lg={15}>
            <Card style={{ marginBottom: 24 }} styles={{ body: { padding: 28 } }}>
              <Title level={1} style={{ marginTop: 0, fontSize: '1.75rem' }}>
                {o.phoneTitle}
              </Title>
              <Form.Item
                name="imei"
                label={o.imei}
                normalize={(v: string) => v.replace(/\D/g, '').slice(0, 15)}
                extra={
                  <>
                    {o.imeiDial} <strong>*#06#</strong> {o.imeiDialSuffix} {o.imeiHelp}
                  </>
                }
                rules={[
                  { required: true, message: o.imeiRequired },
                  {
                    validator: (_, v: string) => (!v || isValidImei(v) ? Promise.resolve() : Promise.reject(new Error(o.imeiInvalid))),
                  },
                ]}
              >
                <Input
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={o.imeiPlaceholder}
                  size="large"
                  showCount={{ formatter: ({ count }) => `${count} / 15` }}
                />
              </Form.Item>
            </Card>

            <Card title={o.contactTitle} style={{ marginBottom: 24 }} styles={{ body: { padding: 28 } }}>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item name="name" label={o.name} rules={[{ required: true, whitespace: true, message: o.nameRequired }]}>
                    <Input autoComplete="name" size="large" maxLength={100} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="email" label={o.email} rules={[{ required: true, type: 'email', message: o.emailInvalid }]}>
                    <Input type="email" autoComplete="email" size="large" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title={o.paymentTitle} styles={{ body: { padding: 28 } }}>
              <Paragraph type="secondary">{o.paymentText}</Paragraph>
              <Form.Item
                name="terms"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
                rules={[{ validator: (_, v: boolean) => (v ? Promise.resolve() : Promise.reject(new Error(o.termsRequired))) }]}
              >
                <Checkbox>
                  {o.accept} <Link to={to('/')}>{o.terms}</Link> {o.and} <Link to={to('/')}>{o.privacy}</Link>.
                </Checkbox>
              </Form.Item>
            </Card>
          </Col>

          <Col xs={24} lg={9}>
            <Card title={o.summary} style={{ position: 'sticky', top: 96 }} styles={{ body: { padding: 28 } }}>
              <Descriptions
                column={1}
                size="small"
                items={[
                  { label: o.phone, children: `${label(selection.brand)} ${label(selection.model)}` },
                  { label: o.carrier, children: `${label(selection.carrier)} (${label(selection.country)})` },
                  { label: o.delivery, children: t.ph.delivery },
                ]}
              />
              <Divider style={{ margin: '16px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Text strong>{o.total}</Text>
                <PriceTag {...priceState} />
              </div>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                icon={<LockOutlined />}
                loading={submitting}
                disabled={!priceState.price}
                style={{ marginTop: 20, height: 52, fontWeight: 600 }}
              >
                {o.pay}
              </Button>
              <div style={{ textAlign: 'center', margin: '14px 0' }}>
                <Link to={to('/#liberar')}>{o.back}</Link>
              </div>
              <Alert type="info" showIcon={false} title={`${o.refund}: ${t.ph.refund}`} />
            </Card>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
