import React, { useEffect, useState } from 'react';
import { Button, Spin, InputNumber, Breadcrumb, Divider, Tag } from 'antd';
import {
  ShoppingOutlined,
  CheckCircleOutlined,
  GiftOutlined,
  TruckOutlined,
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../services/api';
import { formatPrice } from '../data/mockData';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    fetchProducts().then(({ data }) => {
      if (active) {
        setProducts(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  const product = products.find((p) => String(p.id) === String(id) || p.slug === id);
  const related = products
    .filter((p) => product && p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const handleBuyNow = () => {
    if (!product || !product.in_stock) return;
    addToCart(product, quantity, false);
    navigate('/checkout');
  };

  return (
    <div>
      <Header />

      <main className="luxury-container" style={{ paddingTop: 28, paddingBottom: 48 }}>
        <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Breadcrumb
            items={[
              { title: <Link to="/">Accueil</Link> },
              {
                title: product ? (
                  <Link to={`/?category=${encodeURIComponent(product.category)}`}>
                    {product.category}
                  </Link>
                ) : (
                  'Collection'
                ),
              },
              { title: product?.name || 'Produit' },
            ]}
          />
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            style={{ color: '#4A463F' }}
          >
            Retour
          </Button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Spin size="large" />
          </div>
        ) : !product ? (
          <div className="luxury-card" style={{ textAlign: 'center', padding: 60 }}>
            <h2 className="serif-title">Produit introuvable</h2>
            <Button type="primary" onClick={() => navigate('/')}>
              Retour à la boutique
            </Button>
          </div>
        ) : (
          <>
            <div className="product-detail-grid">
              <div className="detail-image-box">
                <img src={product.image_url} alt={product.name} />
              </div>

              <div>
                <div className="section-eyebrow" style={{ marginBottom: 6 }}>
                  {product.category}
                </div>
                <h1
                  className="serif-title"
                  style={{ fontSize: 'clamp(30px, 4vw, 44px)', margin: '0 0 10px 0', lineHeight: 1.1 }}
                >
                  {product.name}
                </h1>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <Tag color={product.in_stock ? 'success' : 'default'}>
                    {product.in_stock ? 'En stock' : 'Rupture de stock'}
                  </Tag>
                  {product.waterproof && <Tag color="gold">Waterproof</Tag>}
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
                  <span style={{ fontSize: 28, fontWeight: 700, color: '#1F1F1F' }}>
                    {formatPrice(product.price)}
                  </span>
                  {product.compare_at_price &&
                    Number(product.compare_at_price) > Number(product.price) && (
                      <span
                        style={{
                          fontSize: 16,
                          color: '#9A9387',
                          textDecoration: 'line-through',
                        }}
                      >
                        {formatPrice(product.compare_at_price)}
                      </span>
                    )}
                </div>

                <p style={{ fontSize: 15, lineHeight: 1.75, color: '#4A463F' }}>
                  {product.description}
                </p>

                <div className="detail-specs-list">
                  <div className="detail-spec-card">
                    <CheckCircleOutlined style={{ color: '#C6A75E', fontSize: 18 }} />
                    <span>{product.material || 'Acier inoxydable 316L'}</span>
                  </div>
                  <div className="detail-spec-card">
                    <GiftOutlined style={{ color: '#C6A75E', fontSize: 18 }} />
                    <span>
                      {product.gift_box_included
                        ? 'Coffret cadeau luxe inclus'
                        : 'Emballage soigné'}
                    </span>
                  </div>
                  <div className="detail-spec-card">
                    <TruckOutlined style={{ color: '#C6A75E', fontSize: 18 }} />
                    <span>Livraison 58 wilayas</span>
                  </div>
                  <div className="detail-spec-card">
                    <SafetyCertificateOutlined style={{ color: '#C6A75E', fontSize: 18 }} />
                    <span>Paiement à la livraison</span>
                  </div>
                </div>

                <Divider style={{ borderColor: '#EAE4D7' }} />

                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066', marginBottom: 4 }}>
                      Quantité
                    </div>
                    <InputNumber
                      min={1}
                      max={20}
                      value={quantity}
                      onChange={(val) => setQuantity(val || 1)}
                      disabled={!product.in_stock}
                      style={{ width: 96 }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Button
                    type="primary"
                    size="large"
                    block
                    disabled={!product.in_stock}
                    onClick={handleBuyNow}
                    style={{ textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600 }}
                  >
                    {product.in_stock ? 'Commander maintenant' : 'Actuellement épuisé'}
                  </Button>
                  <Button
                    size="large"
                    block
                    disabled={!product.in_stock}
                    icon={<ShoppingOutlined />}
                    onClick={() => addToCart(product, quantity, true)}
                    style={{ borderColor: '#C6A75E', color: '#1F1F1F' }}
                  >
                    Ajouter au panier
                  </Button>
                </div>

                {Array.isArray(product.details) && product.details.length > 0 && (
                  <div style={{ marginTop: 28 }}>
                    <h3 className="serif-title" style={{ fontSize: 22, marginBottom: 10 }}>
                      Détails du bijou
                    </h3>
                    <ul style={{ paddingLeft: 18, color: '#4A463F', lineHeight: 1.9, margin: 0 }}>
                      {product.details.map((line, idx) => (
                        <li key={idx}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <section style={{ marginTop: 72 }}>
                <div className="section-header">
                  <div className="section-eyebrow">Vous aimerez aussi</div>
                  <h2 className="section-title">Pièces similaires</h2>
                  <div className="gold-divider" />
                </div>
                <div className="product-grid">
                  {related.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
