import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Card, Descriptions, Result, Spin, Steps } from 'antd';
import { PLACEHOLDER } from '../data';
import { fetchCheckoutStatus, formatPrice, type CheckoutStatus } from '../api';

export default function Confirmation() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id') ?? '';
  const [data, setData] = useState<CheckoutStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('Falta el identificador del pago');
      return;
    }
    fetchCheckoutStatus(sessionId).then(setData, (e: Error) => setError(e.message));
  }, [sessionId]);

  const paid = data?.paymentStatus === 'paid';
  const home = (
    <Link to="/">
      <Button type="primary" size="large">
        Volver al inicio
      </Button>
    </Link>
  );

  let content: React.ReactNode;
  if (error) {
    content = <Result status="error" title="No hemos podido comprobar tu pago" subTitle={error} extra={home} />;
  } else if (!data) {
    content = (
      <div style={{ padding: 64, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  } else if (paid) {
    content = (
      <Result
        status="success"
        title="¡Pago recibido!"
        subTitle={`Pedido ${data.orderRef}. Te enviaremos el código y las instrucciones a ${data.email ?? 'tu email'} en ${PLACEHOLDER.delivery}.`}
        extra={home}
      >
        <Descriptions
          column={1}
          size="small"
          bordered
          items={[
            { label: 'Móvil', children: `${data.brand ?? ''} ${data.model ?? ''}` },
            { label: 'Operador', children: `${data.carrier ?? ''} (${data.country ?? ''})` },
            {
              label: 'Importe',
              children: data.amount != null && data.currency ? formatPrice({ amount: data.amount, currency: data.currency }) : '—',
            },
          ]}
        />
      </Result>
    );
  } else {
    content = (
      <Result
        status="info"
        title="Estamos esperando la confirmación del pago"
        subTitle="Algunos métodos de pago tardan un poco en confirmarse. Te avisaremos por email en cuanto se complete."
        extra={home}
      />
    );
  }

  return (
    <div className="container" style={{ maxWidth: 1100, padding: '40px 24px 80px' }}>
      <Steps
        current={2}
        status={error ? 'error' : paid ? 'finish' : 'process'}
        style={{ marginBottom: 28 }}
        items={[{ title: 'Tu móvil' }, { title: 'IMEI y pago' }, { title: 'Confirmación' }]}
      />
      <Card style={{ maxWidth: 680, margin: '0 auto' }}>{content}</Card>
    </div>
  );
}
