import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, App, Button, Card, Checkbox, Col, Descriptions, Divider, Form, Input, Row, Steps, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { PLACEHOLDER, isValidImei } from '../data';
import { createCheckout, selectionFromParams, usePrice } from '../api';
import PriceTag from '../components/PriceTag';

const { Title, Text, Paragraph } = Typography;

interface OrderForm {
  imei: string;
  name: string;
  email: string;
  terms: boolean;
}

export default function Order() {
  const [params] = useSearchParams();
  const selection = selectionFromParams(params);
  const cancelled = params.get('cancelado') === '1';
  const priceState = usePrice(selection);
  const { message } = App.useApp();
  const [form] = Form.useForm<OrderForm>();
  const [submitting, setSubmitting] = useState(false);

  const onFinish = async (values: OrderForm) => {
    setSubmitting(true);
    try {
      const { url } = await createCheckout({
        selection,
        imei: values.imei,
        name: values.name,
        email: values.email,
      });
      // Redirige a la página de pago segura de Stripe.
      window.location.assign(url);
    } catch (e) {
      message.error((e as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 1100, padding: '40px 24px 80px' }}>
      <Steps
        current={1}
        style={{ marginBottom: 28 }}
        items={[{ title: 'Tu móvil' }, { title: 'IMEI y pago' }, { title: 'Confirmación' }]}
      />

      {cancelled && (
        <Alert
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 24 }}
          title="Has cancelado el pago"
          description="No se ha hecho ningún cargo. Puedes revisar tus datos e intentarlo de nuevo."
        />
      )}

      <Form<OrderForm> form={form} layout="vertical" requiredMark={false} onFinish={onFinish} scrollToFirstError>
        <Row gutter={[28, 28]} align="top">
          <Col xs={24} lg={15}>
            <Card style={{ marginBottom: 24 }} styles={{ body: { padding: 28 } }}>
              <Title level={1} style={{ marginTop: 0, fontSize: '1.75rem' }}>
                Datos de tu móvil
              </Title>
              <Form.Item
                name="imei"
                label="IMEI (15 dígitos)"
                normalize={(v: string) => v.replace(/\D/g, '').slice(0, 15)}
                extra={
                  <>
                    Marca <strong>*#06#</strong> en el teléfono para ver tu IMEI.
                  </>
                }
                rules={[
                  { required: true, message: 'Introduce el IMEI de tu móvil' },
                  {
                    validator: (_, v: string) =>
                      !v || isValidImei(v)
                        ? Promise.resolve()
                        : Promise.reject(new Error('El IMEI no es válido: revisa que tenga 15 dígitos correctos')),
                  },
                ]}
              >
                <Input inputMode="numeric" autoComplete="off" placeholder="Ej.: 35XXXXXXXXXXXXX" size="large" showCount={{ formatter: ({ count }) => `${count} / 15` }} />
              </Form.Item>
            </Card>

            <Card title="Dónde te enviamos el código" style={{ marginBottom: 24 }} styles={{ body: { padding: 28 } }}>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="name"
                    label="Nombre"
                    rules={[{ required: true, whitespace: true, message: 'Introduce tu nombre' }]}
                  >
                    <Input autoComplete="name" size="large" maxLength={100} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, type: 'email', message: 'Introduce un email válido' }]}
                  >
                    <Input type="email" autoComplete="email" size="large" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="Pago" styles={{ body: { padding: 28 } }}>
              <Paragraph type="secondary">
                Al continuar irás a la página de pago segura de <strong>Stripe</strong>, donde podrás pagar con tarjeta
                y con los demás métodos que tengas activados en Stripe. No guardamos los datos de tu tarjeta.
              </Paragraph>
              <Form.Item
                name="terms"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
                rules={[
                  {
                    validator: (_, v: boolean) =>
                      v ? Promise.resolve() : Promise.reject(new Error('Debes aceptar las condiciones para continuar')),
                  },
                ]}
              >
                <Checkbox>
                  Acepto las <Link to="/">condiciones de venta</Link> y la <Link to="/">política de privacidad</Link>.
                </Checkbox>
              </Form.Item>
            </Card>
          </Col>

          <Col xs={24} lg={9}>
            <Card title="Resumen" style={{ position: 'sticky', top: 96 }} styles={{ body: { padding: 28 } }}>
              <Descriptions
                column={1}
                size="small"
                items={[
                  { label: 'Móvil', children: `${selection.brand} ${selection.model}` },
                  { label: 'Operador', children: `${selection.carrier} (${selection.country})` },
                  { label: 'Entrega', children: PLACEHOLDER.delivery },
                ]}
              />
              <Divider style={{ margin: '16px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Text strong>Total</Text>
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
                Ir al pago seguro
              </Button>
              <div style={{ textAlign: 'center', margin: '14px 0' }}>
                <Link to="/#liberar">Volver y cambiar el móvil</Link>
              </div>
              <Alert type="info" showIcon={false} title={`Garantía de devolución: ${PLACEHOLDER.refund}`} />
            </Card>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
