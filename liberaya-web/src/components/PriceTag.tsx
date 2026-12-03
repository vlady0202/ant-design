import { Spin, Tooltip } from 'antd';
import { formatPrice, type Price } from '../api';

interface Props {
  price: Price | null;
  loading: boolean;
  error: string | null;
}

/** Muestra el precio que devuelve el servidor, con estados de carga y error. */
export default function PriceTag({ price, loading, error }: Props) {
  if (loading && !price) return <Spin size="small" />;
  if (error || !price) {
    return (
      <Tooltip title={error ?? undefined}>
        <span className="price" style={{ fontSize: '1.125rem' }}>
          Consultar precio
        </span>
      </Tooltip>
    );
  }
  return <span className="price">{formatPrice(price)}</span>;
}
