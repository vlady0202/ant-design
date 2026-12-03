import { useNavigate } from 'react-router-dom';
import { Button, Card, Col, Flex, Form, Radio, Row, Select, Typography } from 'antd';
import { CARRIERS_BY_COUNTRY, MODELS_BY_BRAND, PLACEHOLDER, type PhoneSelection } from '../data';
import { usePrice } from '../api';
import PriceTag from './PriceTag';

interface Props {
  value: PhoneSelection;
  onChange: (next: PhoneSelection) => void;
}

const toOptions = (list: string[]) => list.map((v) => ({ value: v, label: v }));

export default function PriceCalculator({ value, onChange }: Props) {
  const navigate = useNavigate();
  const { brand, model, country, carrier } = value;
  const priceState = usePrice(value);

  return (
    <Card className="calculator" id="liberar" styles={{ body: { padding: 32 } }}>
      <Typography.Title level={2} style={{ marginTop: 0, fontSize: '1.5rem' }}>
        Calcula el precio de tu liberación
      </Typography.Title>
      <Form layout="vertical" requiredMark={false}>
        <Form.Item label="1. Marca">
          <Radio.Group
            optionType="button"
            buttonStyle="solid"
            value={brand}
            options={toOptions(Object.keys(MODELS_BY_BRAND))}
            onChange={(e) => {
              const b = e.target.value as string;
              onChange({ ...value, brand: b, model: MODELS_BY_BRAND[b][0] });
            }}
          />
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="2. Modelo">
              <Select
                showSearch
                value={model}
                options={toOptions(MODELS_BY_BRAND[brand])}
                onChange={(m) => onChange({ ...value, model: m })}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="3. País del operador">
              <Select
                value={country}
                options={toOptions(Object.keys(CARRIERS_BY_COUNTRY))}
                onChange={(c) => onChange({ ...value, country: c, carrier: CARRIERS_BY_COUNTRY[c][0] })}
              />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="4. Operador de origen">
          <Select
            showSearch
            value={carrier}
            options={toOptions(CARRIERS_BY_COUNTRY[country])}
            onChange={(o) => onChange({ ...value, carrier: o })}
          />
        </Form.Item>
      </Form>

      <div className="price-box">
        <Flex vertical gap={4}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {brand} {model} · {carrier} ({country})
          </Typography.Text>
          <PriceTag {...priceState} />
        </Flex>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          Entrega: {PLACEHOLDER.delivery}
        </Typography.Text>
      </div>

      <Button
        type="primary"
        size="large"
        block
        style={{ marginTop: 20, height: 52, fontWeight: 600 }}
        disabled={!priceState.price}
        onClick={() => navigate(`/pedido?${new URLSearchParams({ ...value })}`)}
      >
        Liberar mi móvil
      </Button>
      <Typography.Paragraph type="secondary" style={{ textAlign: 'center', margin: '12px 0 0', fontSize: 13 }}>
        ¿No sabes tu operador? <a href="#ayuda">Te ayudamos a averiguarlo</a>
      </Typography.Paragraph>
    </Card>
  );
}
