import React from 'react';
import { Drawer, Button, Empty, Space } from 'antd';
import {
  DeleteOutlined,
  MinusOutlined,
  PlusOutlined,
  ShoppingOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../data/mockData';

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQuantity, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <Drawer
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShoppingOutlined style={{ color: '#C6A75E' }} />
          <span className="serif-title" style={{ fontSize: 22, fontWeight: 600 }}>
            Mon Panier
          </span>
        </div>
      }
      placement="right"
      open={drawerOpen}
      onClose={() => setDrawerOpen(false)}
      width={Math.min(420, typeof window !== 'undefined' ? window.innerWidth : 420)}
      closeIcon={<CloseOutlined style={{ color: '#1F1F1F' }} />}
      footer={
        items.length > 0 ? (
          <div style={{ padding: '8px 4px' }}>
            <div className="summary-row" style={{ paddingTop: 0 }}>
              <span>Sous-total</span>
              <strong style={{ fontSize: 17, color: '#1F1F1F' }}>{formatPrice(subtotal)}</strong>
            </div>
            <p style={{ fontSize: 12, color: '#767066', margin: '0 0 14px 0' }}>
              Livraison calculée selon votre wilaya à l’étape suivante.
            </p>
            <Button
              type="primary"
              block
              size="large"
              onClick={handleCheckout}
              style={{
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                fontWeight: 600,
              }}
            >
              Passer la commande
            </Button>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div style={{ paddingTop: 60 }}>
          <Empty
            description={
              <span style={{ color: '#767066' }}>Votre panier Aura Bijoux est vide</span>
            }
          >
            <Button type="primary" onClick={() => setDrawerOpen(false)}>
              Découvrir la collection
            </Button>
          </Empty>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                gap: 14,
                padding: 12,
                background: '#FFFFFF',
                border: '1px solid #EFEAE0',
                borderRadius: 4,
              }}
            >
              <img
                src={item.image_url}
                alt={item.name}
                loading="lazy"
                decoding="async"
                style={{
                  width: 78,
                  height: 92,
                  objectFit: 'cover',
                  borderRadius: 3,
                  flexShrink: 0,
                  background: '#F4F0E8',
                }}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong className="serif-title" style={{ fontSize: 17, lineHeight: 1.2 }}>
                      {item.name}
                    </strong>
                    <button
                      type="button"
                      aria-label="Retirer"
                      onClick={() => removeFromCart(item.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#9A9387',
                        cursor: 'pointer',
                        padding: 2,
                      }}
                    >
                      <DeleteOutlined />
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: '#C6A75E', marginTop: 2 }}>{item.category}</div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <Space.Compact size="small">
                    <Button
                      icon={<MinusOutlined />}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    />
                    <Button disabled style={{ minWidth: 34, color: '#1F1F1F', cursor: 'default' }}>
                      {item.quantity}
                    </Button>
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    />
                  </Space.Compact>

                  <span style={{ fontWeight: 700, fontSize: 15, color: '#141210', whiteSpace: 'nowrap' }}>
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}
