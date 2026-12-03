import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Card, Descriptions, Result, Spin, Steps } from 'antd';
import { fetchCheckoutStatus, formatPrice, type CheckoutStatus } from '../api';
import { useI18n } from '../i18n';

export default function Confirmation() {
  const { lang, t, to, label } = useI18n();
  const c = t.confirm;
  const [params] = useSearchParams();
  const sessionId = params.get('session_id') ?? '';
  const [data, setData] = useState<CheckoutStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError(c.missingId);
      return;
    }
    fetchCheckoutStatus(sessionId, lang).then(setData, (e: Error) => setError(e.message));
  }, [sessionId, lang, c.missingId]);

  const paid = data?.paymentStatus === 'paid';
  const home = (
    <Link to={to('/')}>
      <Button type="primary" size="large">
        {c.home}
      </Button>
    </Link>
  );

  let content: React.ReactNode;
  if (error) {
    content = <Result status="error" title={c.errorTitle} subTitle={error} extra={home} />;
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
        title={c.paidTitle}
        subTitle={c.paidText(data.orderRef, data.email ?? c.yourEmail, t.ph.delivery)}
        extra={home}
      >
        <Descriptions
          column={1}
          size="small"
          bordered
          items={[
            { label: c.phone, children: `${label(data.brand ?? '')} ${label(data.model ?? '')}` },
            { label: c.carrier, children: `${label(data.carrier ?? '')} (${label(data.country ?? '')})` },
            {
              label: c.amount,
              children:
                data.amount != null && data.currency
                  ? formatPrice({ amount: data.amount, currency: data.currency }, t.meta.numberLocale)
                  : '—',
            },
          ]}
        />
      </Result>
    );
  } else {
    content = <Result status="info" title={c.pendingTitle} subTitle={c.pendingText} extra={home} />;
  }

  return (
    <div className="container" style={{ maxWidth: 1100, padding: '40px 24px 80px' }}>
      <Steps
        current={2}
        status={error ? 'error' : paid ? 'finish' : 'process'}
        style={{ marginBottom: 28 }}
        items={t.steps.map((title) => ({ title }))}
      />
      <Card style={{ maxWidth: 680, margin: '0 auto' }}>{content}</Card>
    </div>
  );
}
