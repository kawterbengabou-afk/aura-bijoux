import React, { useEffect, useMemo, useState } from 'react';
import { Button, Select, Spin, Empty } from 'antd';
import {
  GiftOutlined,
  CrownOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import ProductCard from '../components/ProductCard';
import TrustMarquee from '../components/TrustMarquee';
import KpiHighlights from '../components/KpiHighlights';
import FaqAccordion from '../components/FaqAccordion';
import ScrollReveal from '../components/ScrollReveal';
import { fetchProducts } from '../services/api';
import { CATEGORIES } from '../data/mockData';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'Tous';
  const initialQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : 'Tous'
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    let mounted = true;
    fetchProducts().then(({ data }) => {
      if (mounted) {
        setProducts(data);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramQ = searchParams.get('q');
    if (paramCat && CATEGORIES.includes(paramCat)) setActiveCategory(paramCat);
    if (paramQ !== null) setSearchQuery(paramQ);
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'Tous') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (activeCategory !== 'Tous') {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price_asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const scrollToCollection = () => {
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategorySelect={handleCategoryChange}
      />

      {/* HERO SECTION — PHOTO-FIRST LUXURY BANNER */}
      <section className="hero-section" aria-label="Aura Bijoux Collection">
        <div className="luxury-container">
          <div className="hero-banner-card">
            <img
              src="/images/hero.jpg"
              alt="Aura Bijoux — Collection de luxe"
              className="hero-bg-image"
              decoding="async"
              fetchPriority="high"
            />
            <div className="hero-banner-scrim" aria-hidden="true" />

            <div className="hero-float-badge hero-float-top">
              <div className="hero-badge-icon">
                <CrownOutlined />
              </div>
              <div>
                <strong>Acier Inoxydable</strong>
                <span>Waterproof</span>
              </div>
            </div>

            <div className="hero-float-badge hero-float-bottom">
              <div className="hero-badge-icon">
                <GiftOutlined />
              </div>
              <div>
                <strong>Coffret Luxe Offert</strong>
                <span>Prêt à offrir</span>
              </div>
            </div>

            <div className="hero-cta-wrap">
              <Button
                type="primary"
                className="hero-cta-btn"
                onClick={scrollToCollection}
                icon={<ArrowRightOutlined />}
                iconPosition="end"
              >
                Découvrir la collection
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* INFINITE MARQUEE / TRUST RIBBON */}
      <TrustMarquee />

      {/* ANIMATED KPI HIGHLIGHTS */}
      <KpiHighlights />

      {/* COLLECTION GRID */}
      <section id="collection" className="section-spacing">
        <div className="luxury-container">
          <ScrollReveal className="section-header">
            <div className="section-eyebrow">Notre Sélection</div>
            <h2 className="section-title">La Collection Aura</h2>
            <div className="gold-divider" />
          </ScrollReveal>

          <ScrollReveal delay={80} className="filter-toolbar">
            <div className="category-pills" role="tablist" aria-label="Filtrer par catégorie">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`category-pill ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: '#767066', whiteSpace: 'nowrap' }}>
                {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''}
              </span>
              <Select
                value={sortBy}
                onChange={setSortBy}
                style={{ width: 190 }}
                options={[
                  { value: 'featured', label: 'Trier : Sélection' },
                  { value: 'price_asc', label: 'Prix croissant' },
                  { value: 'price_desc', label: 'Prix décroissant' },
                ]}
              />
            </div>
          </ScrollReveal>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <Spin size="large" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <Empty description="Aucun bijou ne correspond à votre recherche." />
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product, index) => (
                <ScrollReveal key={product.id} delay={Math.min(index * 60, 240)}>
                  <ProductCard product={product} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* EDITORIAL SECTION */}
      <section className="editorial-section">
        <div className="luxury-container">
          <div className="editorial-grid">
            <ScrollReveal>
              <img
                src="/images/parure-red.jpg"
                alt="Coffret cadeau Aura Bijoux"
                className="editorial-img"
                loading="lazy"
                decoding="async"
              />
            </ScrollReveal>
            <ScrollReveal delay={120}>
              <div className="section-eyebrow">Savoir-faire &amp; Raffinement</div>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 8 }}>
                Un écrin d’exception pour chaque moment
              </h2>
              <div className="gold-divider-left" />
              <p style={{ fontSize: 15, lineHeight: 1.8, color: '#4A463F', marginBottom: 24 }}>
                Chaque création Aura Bijoux est sélectionnée pour l’éclat de ses finitions, sa
                résistance à l’eau et son allure intemporelle. Livrée dans un coffret cadeau luxe,
                votre commande est prête à faire briller vos proches ou à vous faire plaisir.
              </p>
              <Button
                type="primary"
                size="large"
                onClick={scrollToCollection}
                style={{ textTransform: 'uppercase', letterSpacing: '0.12em' }}
              >
                Explorer les parures
              </Button>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FAQ ACCORDION */}
      <FaqAccordion />

      <Footer />
      <CartDrawer />
    </div>
  );
}
