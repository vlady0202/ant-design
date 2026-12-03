import { Spin, Tooltip } from 'antd';
import { formatPrice, type Price } from '../api';
import { useI18n } from '../i18n';

interface Props {
  price: Price | null;
  loading: boolean;
  error: string | null;
}

/** Muestra el precio que devuelve el servidor, con estados de carga y error. */
export default function PriceTag({ price, loading, error }: Props) {
  const { t } = useI18n();
  if (loading && !price) return <Spin size="small" />;
  if (error || !price) {
    return (
      <Tooltip title={error ?? undefined}>
        <span className="price" style={{ fontSize: '1.125rem' }}>
          {t.calc.askPrice}
        </span>
      </Tooltip>
    );
  }
  return <span className="price">{formatPrice(price, t.meta.numberLocale)}</span>;
}
