import React, { useMemo, useState } from 'react';
import {
  Form,
  Input,
  Select,
  Radio,
  Button,
  Divider,
  Empty,
  Result,
  Tag,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  HomeOutlined,
  ShopOutlined,
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import { useCart } from '../context/CartContext';
import { ALGERIAN_WILAYAS, getDeliveryPrice } from '../data/wilayas';
import { formatPrice } from '../data/mockData';
import { createOrder } from '../services/api';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [selectedWilaya, setSelectedWilaya] = useState(null);
  const [deliveryType, setDeliveryType] = useState('domicile');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const deliveryPrice = useMemo(
    () => getDeliveryPrice(selectedWilaya, deliveryType),
    [selectedWilaya, deliveryType]
  );

  const totalAmount = subtotal + deliveryPrice;

  const handleDeliveryTypeChange = (e) => {
    const nextType = e.target.value;
    setDeliveryType(nextType);
    if (nextType === 'stop_desk') {
      // Clear required validation error if switching to Stop Desk
      form.setFields([{ name: 'address', errors: [] }]);
    }
  };

  const handleFinish = async (values) => {
    if (items.length === 0) {
      message.warning('Votre panier est vide.');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customer_name: values.customer_name,
        phone: values.phone,
        wilaya: values.wilaya,
        commune: values.commune,
        delivery_type: deliveryType,
        address: deliveryType === 'stop_desk' ? values.address || null : values.address,
        delivery_price: deliveryPrice,
        notes: values.notes || '',
      };

      const orderItems = items.map((item) => ({
        product_id: item.id,
        product_name: item.name,
        unit_price: item.price,
        quantity: item.quantity,
        image_url: item.image_url,
      }));

      const savedOrder = await createOrder(orderPayload, orderItems);
      setConfirmedOrder(savedOrder);
      clearCart();
      window.scrollTo(0, 0);
      message.success('Votre commande a bien été enregistrée !');
    } catch (err) {
      console.error(err);
      message.error("Une erreur s'est produite lors de l'envoi de votre commande.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Header />

      <main className="luxury-container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        {confirmedOrder ? (
          <div className="luxury-card" style={{ maxWidth: 680, margin: '24px auto' }}>
            <Result
              icon={<CheckCircleOutlined style={{ color: '#C6A75E' }} />}
              title={
                <span className="serif-title" style={{ fontSize: 32, color: '#1F1F1F' }}>
                  Merci pour votre commande
                </span>
              }
              subTitle={
                <span style={{ color: '#6B655B', fontSize: 15 }}>
                  Référence : <strong>{confirmedOrder.id}</strong> — Notre équipe vous contactera
                  très prochainement par téléphone pour confirmer l’expédition.
                </span>
              }
              extra={[
                <Button type="primary" key="home" size="large" onClick={() => navigate('/')}>
                  Continuer mes achats
                </Button>,
              ]}
            />

            <Divider style={{ borderColor: '#EAE4D7' }} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066' }}>
                  Client
                </div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{confirmedOrder.customer_name}</div>
                <div style={{ color: '#4A463F' }}>{confirmedOrder.phone}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066' }}>
                  Livraison
                </div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>
                  {confirmedOrder.wilaya} — {confirmedOrder.commune}
                </div>
                <div style={{ color: '#4A463F' }}>
                  <Tag color="gold" style={{ marginTop: 4 }}>
                    {confirmedOrder.delivery_type === 'stop_desk'
                      ? 'Stop Desk (Bureau)'
                      : 'À domicile'}
                  </Tag>
                  {confirmedOrder.address ? (
                    <div style={{ fontSize: 13, marginTop: 4 }}>{confirmedOrder.address}</div>
                  ) : null}
                </div>
              </div>
            </div>

            <div style={{ background: '#FAF8F5', padding: 16, borderRadius: 4, border: '1px solid #EFEAE0' }}>
              {(confirmedOrder.order_items || []).map((item, idx) => (
                <div key={idx} className="summary-row">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <strong>{formatPrice(item.unit_price * item.quantity)}</strong>
                </div>
              ))}
              <div className="summary-row">
                <span>Livraison</span>
                <span>{formatPrice(confirmedOrder.delivery_price)}</span>
              </div>
              <div className="summary-row total">
                <span>Total à payer à la livraison</span>
                <span style={{ color: '#A68840' }}>{formatPrice(confirmedOrder.total_amount)}</span>
              </div>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="luxury-card" style={{ maxWidth: 560, margin: '40px auto', textAlign: 'center', padding: 48 }}>
            <Empty description="Votre panier est vide. Ajoutez un bijou avant de commander.">
              <Link to="/">
                <Button type="primary" size="large">
                  Découvrir la collection
                </Button>
              </Link>
            </Empty>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div className="section-eyebrow">Paiement à la livraison · Algérie</div>
                <h1 className="serif-title" style={{ fontSize: 'clamp(28px, 4vw, 40px)', margin: 0 }}>
                  Finaliser votre commande
                </h1>
              </div>
              <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
                Retour boutique
              </Button>
            </div>

            <div className="checkout-grid">
              {/* CHECKOUT FORM */}
              <div className="luxury-card">
                <h2 className="serif-title" style={{ fontSize: 24, marginTop: 0, marginBottom: 18 }}>
                  Informations de livraison
                </h2>

                <Form
                  form={form}
                  layout="vertical"
                  initialValues={{ delivery_type: 'domicile' }}
                  onFinish={handleFinish}
                  requiredMark="optional"
                >
                  <Form.Item
                    label="Nom complet"
                    name="customer_name"
                    rules={[
                      { required: true, message: 'Veuillez saisir votre nom complet.' },
                      { min: 3, message: 'Minimum 3 caractères.' },
                    ]}
                  >
                    <Input placeholder="Ex : Amira Benali" size="large" />
                  </Form.Item>

                  <Form.Item
                    label="Numéro de téléphone"
                    name="phone"
                    rules={[
                      { required: true, message: 'Veuillez saisir votre numéro de téléphone.' },
                      {
                        pattern: /^[0-9+\s-]{9,15}$/,
                        message: 'Numéro de téléphone invalide (ex : 0550 12 34 56).',
                      },
                    ]}
                  >
                    <Input placeholder="05XX XX XX XX / 06XX / 07XX" size="large" inputMode="tel" />
                  </Form.Item>

                  <Form.Item label="Mode de livraison" name="delivery_type">
                    <Radio.Group
                      value={deliveryType}
                      onChange={handleDeliveryTypeChange}
                      style={{ width: '100%' }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                        <label
                          style={{
                            border: `1.5px solid ${deliveryType === 'domicile' ? '#C6A75E' : '#E6DEC9'}`,
                            background: deliveryType === 'domicile' ? '#FBF7ED' : '#FFFFFF',
                            borderRadius: 4,
                            padding: '12px 14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <Radio value="domicile" />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                              <HomeOutlined style={{ marginRight: 6, color: '#C6A75E' }} />
                              À domicile
                            </div>
                            <div style={{ fontSize: 11.5, color: '#767066' }}>
                              Livré devant chez vous
                            </div>
                          </div>
                        </label>

                        <label
                          style={{
                            border: `1.5px solid ${deliveryType === 'stop_desk' ? '#C6A75E' : '#E6DEC9'}`,
                            background: deliveryType === 'stop_desk' ? '#FBF7ED' : '#FFFFFF',
                            borderRadius: 4,
                            padding: '12px 14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <Radio value="stop_desk" />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                              <ShopOutlined style={{ marginRight: 6, color: '#C6A75E' }} />
                              Stop Desk
                            </div>
                            <div style={{ fontSize: 11.5, color: '#767066' }}>
                              Retrait au bureau (moins cher)
                            </div>
                          </div>
                        </label>
                      </div>
                    </Radio.Group>
                  </Form.Item>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                    <Form.Item
                      label="Wilaya (58 wilayas)"
                      name="wilaya"
                      rules={[{ required: true, message: 'Veuillez choisir votre wilaya.' }]}
                    >
                      <Select
                        showSearch
                        size="large"
                        placeholder="Sélectionnez votre wilaya"
                        optionFilterProp="label"
                        onChange={(val) => setSelectedWilaya(val)}
                        options={ALGERIAN_WILAYAS.map((w) => ({
                          value: `${w.code} - ${w.name}`,
                          label: `${w.code} - ${w.name} (${formatPrice(
                            deliveryType === 'stop_desk' ? w.stopDeskPrice : w.homePrice
                          )})`,
                        }))}
                      />
                    </Form.Item>

                    <Form.Item
                      label="Commune"
                      name="commune"
                      rules={[{ required: true, message: 'Veuillez saisir votre commune.' }]}
                    >
                      <Input placeholder="Ex : Hydra, Es Sénia..." size="large" />
                    </Form.Item>
                  </div>

                  <Form.Item
                    label={
                      deliveryType === 'stop_desk'
                        ? 'Adresse (Optionnel — Stop Desk sélectionné)'
                        : 'Adresse complète'
                    }
                    name="address"
                    rules={
                      deliveryType === 'stop_desk'
                        ? []
                        : [
                            {
                              required: true,
                              message: 'Veuillez indiquer votre adresse de livraison à domicile.',
                            },
                          ]
                    }
                  >
                    <Input
                      size="large"
                      placeholder={
                        deliveryType === 'stop_desk'
                          ? 'Facultatif (nom du bureau souhaité si besoin)'
                          : 'Rue, bâtiment, numéro d’appartement...'
                      }
                    />
                  </Form.Item>

                  <Form.Item label="Notes / instructions (Optionnel)" name="notes">
                    <Input.TextArea
                      rows={3}
                      placeholder="Ex : Appeler avant la livraison, emballage cadeau..."
                    />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    size="large"
                    loading={submitting}
                    style={{
                      height: 50,
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      marginTop: 8,
                    }}
                  >
                    Confirmer la commande — {formatPrice(totalAmount)}
                  </Button>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      marginTop: 14,
                      fontSize: 12.5,
                      color: '#6B655B',
                    }}
                  >
                    <SafetyCertificateOutlined style={{ color: '#C6A75E' }} />
                    <span>Aucun paiement en ligne requis — Payez à la réception</span>
                  </div>
                </Form>
              </div>

              {/* ORDER SUMMARY */}
              <div className="luxury-card" style={{ position: 'sticky', top: 96 }}>
                <h2 className="serif-title" style={{ fontSize: 24, marginTop: 0, marginBottom: 16 }}>
                  Récapitulatif ({items.reduce((s, i) => s + i.quantity, 0)})
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        gap: 12,
                        alignItems: 'center',
                        paddingBottom: 12,
                        borderBottom: '1px solid #EFEAE0',
                      }}
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: 60,
                          height: 70,
                          objectFit: 'cover',
                          borderRadius: 3,
                          background: '#F4F0E8',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="serif-title" style={{ fontSize: 16, fontWeight: 600 }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: 12.5, color: '#5A544B' }}>
                          Qté : {item.quantity} × {formatPrice(item.price)}
                        </div>
                      </div>
                      <strong style={{ fontSize: 15, fontWeight: 700, color: '#141210', whiteSpace: 'nowrap' }}>
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="summary-row">
                  <span>Sous-total</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <div className="summary-row">
                  <span>
                    Livraison ({deliveryType === 'stop_desk' ? 'Stop Desk' : 'Domicile'})
                  </span>
                  <strong>{selectedWilaya ? formatPrice(deliveryPrice) : '—'}</strong>
                </div>
                <div className="summary-row total">
                  <span>Total à payer</span>
                  <span style={{ color: '#A68840' }}>{formatPrice(totalAmount)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
