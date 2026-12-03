import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Alert, Button, Card, Checkbox, Col, Descriptions, Divider, Form, Input, Radio, Result, Row, Steps, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { DEFAULT_SELECTION, PAYMENT_METHODS, PLACEHOLDER, isValidImei, type PhoneSelection } from '../data';

const { Title, Text, Paragraph } = Typography;

interface OrderForm {
  imei: string;
  name: string;
  email: string;
  payment: string;
  terms: boolean;
}

export default function Order() {
  const location = useLocation();
  const selection = (location.state as PhoneSelection | null) ?? DEFAULT_SELECTION;
  const [form] = Form.useForm<OrderForm>();
  const payment = Form.useWatch('payment', form) ?? PAYMENT_METHODS[0];
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onFinish = async () => {
    setSubmitting(true);
    // TODO: crear el pedido y redirigir a la pasarela de pago real.
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    setDone(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container" style={{ maxWidth: 1100, padding: '40px 24px 80px' }}>
      <Steps
        current={done ? 2 : 1}
        style={{ marginBottom: 28 }}
        items={[{ title: 'Tu móvil' }, { title: 'IMEI y pago' }, { title: 'Confirmación' }]}
      />

      {done ? (
        <Card style={{ maxWidth: 640, margin: '0 auto' }}>
          <Result
            status="success"
            title="¡Pedido recibido!"
            subTitle={`Nº de pedido [NÚMERO]. Te enviaremos el código y las instrucciones por email en ${PLACEHOLDER.delivery}.`}
            extra={
              <Link to="/">
                <Button type="primary" size="large">
                  Volver al inicio
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Form<OrderForm>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{ payment: PAYMENT_METHODS[0] }}
          onFinish={onFinish}
          scrollToFirstError
        >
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
                  <Input inputMode="numeric" placeholder="Ej.: 35XXXXXXXXXXXXX" size="large" showCount maxLength={15} />
                </Form.Item>
              </Card>

              <Card title="Dónde te enviamos el código" style={{ marginBottom: 24 }} styles={{ body: { padding: 28 } }}>
                <Row gutter={16}>
                  <Col xs={24} sm={12}>
                    <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'Introduce tu nombre' }]}>
                      <Input autoComplete="name" size="large" />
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

              <Card title="Método de pago" styles={{ body: { padding: 28 } }}>
                <Form.Item name="payment" style={{ marginBottom: 12 }}>
                  <Radio.Group
                    optionType="button"
                    buttonStyle="solid"
                    size="large"
                    options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                  />
                </Form.Item>
                <Paragraph type="secondary" style={{ fontSize: 13 }}>
                  El pago se completa en la pasarela segura de {PLACEHOLDER.paymentProvider}. No guardamos los datos de
                  tu tarjeta.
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
                    { label: 'Pago', children: payment },
                  ]}
                />
                <Divider style={{ margin: '16px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Text strong>Total</Text>
                  <span className="price">{PLACEHOLDER.price} €</span>
                </div>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  icon={<LockOutlined />}
                  loading={submitting}
                  style={{ marginTop: 20, height: 52, fontWeight: 600 }}
                >
                  Pagar y liberar
                </Button>
                <div style={{ textAlign: 'center', margin: '14px 0' }}>
                  <Link to="/#liberar">Volver y cambiar el móvil</Link>
                </div>
                <Alert type="info" showIcon={false} message={`Garantía de devolución: ${PLACEHOLDER.refund}`} />
              </Card>
            </Col>
          </Row>
        </Form>
      )}
    </div>
  );
}
