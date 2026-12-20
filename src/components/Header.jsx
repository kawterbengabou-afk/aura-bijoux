import React, { useEffect, useState } from 'react';
import { Badge, Drawer, Input, Button } from 'antd';
import {
  ShoppingOutlined,
  SearchOutlined,
  MenuOutlined,
  CloseOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const NAV_ITEMS = [
  { label: 'Accueil', to: '/', category: null },
  { label: 'Collection', to: '/#collection', category: 'Tous' },
  { label: 'Parures', to: '/#collection', category: 'Parures' },
  { label: 'Bracelets', to: '/#collection', category: 'Bracelets' },
  { label: 'Montres', to: '/#collection', category: 'Montres' },
];

export default function Header({ searchQuery = '', onSearchChange, activeCategory, onCategorySelect }) {
  const { itemCount, setDrawerOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (item) => {
    setMobileMenuOpen(false);
    if (!item.category) {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (onCategorySelect) {
      onCategorySelect(item.category);
    }

    if (location.pathname !== '/') {
      navigate(`/?category=${encodeURIComponent(item.category)}`);
      return;
    }

    const section = document.getElementById('collection');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchInput = (value) => {
    if (onSearchChange) onSearchChange(value);
    if (location.pathname !== '/' && value.trim()) {
      navigate(`/?q=${encodeURIComponent(value.trim())}`);
    }
  };

  return (
    <>
      <div className="announcement-bar">
        Livraison 58 Wilayas · Paiement à la livraison · Coffret cadeau offert
      </div>

      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="luxury-container header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Ouvrir le menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <MenuOutlined style={{ fontSize: 19 }} />
            </button>

            <Link to="/" className="header-brand" onClick={() => window.scrollTo(0, 0)}>
              <img src="/images/logo.png.jpg" alt="Aura Bijoux" className="header-logo-img" decoding="async" />
              <div className="header-brand-text">
                <span className="header-brand-name">AURA BIJOUX</span>
                <span className="header-brand-sub">Bijoux &amp; Accessoires</span>
              </div>
            </Link>
          </div>

          <nav className="desktop-nav" aria-label="Navigation principale">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.category && activeCategory === item.category && location.pathname === '/';
              return (
                <button
                  key={item.label}
                  type="button"
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  style={{ background: 'none', border: 'none' }}
                  onClick={() => handleNavClick(item)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="header-actions">
            <div className="header-search-wrap">
              <Input
                placeholder="Rechercher..."
                prefix={<SearchOutlined style={{ color: '#9A9387' }} />}
                value={searchQuery}
                allowClear
                onChange={(e) => handleSearchInput(e.target.value)}
                size="middle"
                style={{
                  borderRadius: 999,
                  background: '#FFFFFF',
                  borderColor: '#E6DEC9',
                  height: 38,
                }}
              />
            </div>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Rechercher"
              onClick={() => setMobileSearchOpen((v) => !v)}
            >
              <SearchOutlined style={{ fontSize: 18 }} />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Ouvrir le panier"
              onClick={() => setDrawerOpen(true)}
            >
              <Badge count={itemCount} color="#C6A75E" offset={[2, -2]} size="small">
                <ShoppingOutlined style={{ fontSize: 20, color: '#1F1F1F' }} />
              </Badge>
            </button>
          </div>
        </div>

        {mobileSearchOpen && (
          <div
            style={{
              padding: '0 14px 12px',
              background: '#FAF8F5',
              borderTop: '1px solid #EFEAE0',
            }}
          >
            <Input
              autoFocus
              placeholder="Rechercher une parure, bracelet, montre..."
              prefix={<SearchOutlined style={{ color: '#9A9387' }} />}
              value={searchQuery}
              allowClear
              onChange={(e) => handleSearchInput(e.target.value)}
              style={{ borderRadius: 4, background: '#FFFFFF' }}
            />
          </div>
        )}
      </header>

      <Drawer
        placement="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        width={290}
        closeIcon={<CloseOutlined style={{ color: '#1F1F1F' }} />}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/images/logo.png.jpg"
              alt="Aura Bijoux"
              loading="lazy"
              decoding="async"
              style={{ width: 38, height: 38, objectFit: 'contain', mixBlendMode: 'multiply' }}
            />
            <span className="serif-title" style={{ fontSize: 20, fontWeight: 600, letterSpacing: '0.1em' }}>
              AURA BIJOUX
            </span>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item)}
              style={{
                textAlign: 'left',
                padding: '14px 12px',
                background:
                  item.category && activeCategory === item.category ? '#F3ECDA' : 'transparent',
                border: 'none',
                borderBottom: '1px solid #EFEAE0',
                fontSize: 14,
                fontWeight: 500,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#1F1F1F',
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          ))}

          <div style={{ marginTop: 20 }}>
            <Button
              type="primary"
              block
              icon={<ShoppingOutlined />}
              onClick={() => {
                setMobileMenuOpen(false);
                setDrawerOpen(true);
              }}
            >
              Voir mon panier ({itemCount})
            </Button>

            <Button
              block
              icon={<UserOutlined />}
              style={{ marginTop: 10 }}
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/admin/login');
              }}
            >
              Espace Admin
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  );
}
