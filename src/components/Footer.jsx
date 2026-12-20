import React from 'react';
import {
  InstagramOutlined,
  PhoneOutlined,
  WhatsAppOutlined,
  SafetyCertificateOutlined,
  TruckOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="luxury-container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo-wrap">
              <img
                src="/images/logo.png.jpg"
                alt="Aura Bijoux"
                loading="lazy"
                decoding="async"
                style={{ width: 64, height: 64, objectFit: 'contain' }}
              />
            </div>
            <h3
              className="serif-title"
              style={{ color: '#FFFFFF', fontSize: 24, margin: '0 0 8px 0', letterSpacing: '0.1em' }}
            >
              AURA BIJOUX
            </h3>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, color: 'rgba(234,229,217,0.75)', margin: 0 }}>
              L’élégance intemporelle à votre portée. Des bijoux en acier inoxydable raffinés,
              pensés pour sublimer chaque instant.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Boutique</h4>
            <Link to="/" className="footer-link">Accueil</Link>
            <Link to="/?category=Parures" className="footer-link">Parures</Link>
            <Link to="/?category=Bracelets" className="footer-link">Bracelets</Link>
            <Link to="/?category=Montres" className="footer-link">Montres</Link>
            <Link to="/checkout" className="footer-link">Commander</Link>
          </div>

          <div>
            <h4 className="footer-heading">Services &amp; Garanties</h4>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
              <TruckOutlined style={{ color: '#C6A75E', fontSize: 18, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: '#FFFFFF' }}>
                  Livraison 58 Wilayas
                </div>
                <div style={{ fontSize: 12.5, color: 'rgba(234,229,217,0.7)' }}>
                  À domicile ou en point Stop Desk
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <SafetyCertificateOutlined style={{ color: '#C6A75E', fontSize: 18, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: '#FFFFFF' }}>
                  Paiement à la livraison
                </div>
                <div style={{ fontSize: 12.5, color: 'rgba(234,229,217,0.7)' }}>
                  Payez en toute confiance à réception
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Contact &amp; Réseaux</h4>
            <a href="tel:+213550000000" className="footer-link" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PhoneOutlined style={{ color: '#C6A75E' }} /> +213 550 00 00 00
            </a>
            <a
              href="https://wa.me/213550000000"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <WhatsAppOutlined style={{ color: '#C6A75E' }} /> WhatsApp Direct
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <InstagramOutlined style={{ color: '#C6A75E' }} /> @aurabijoux.dz
            </a>
            <div
              style={{
                marginTop: 14,
                display: 'inline-block',
                border: '1px solid rgba(198,167,94,0.5)',
                padding: '6px 12px',
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#E3CD94',
              }}
            >
              Cash on Delivery · Algérie
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Aura Bijoux. Tous droits réservés.</span>
          <Link to="/admin/login" style={{ color: 'rgba(234,229,217,0.5)', fontSize: 12 }}>
            Administration
          </Link>
        </div>
      </div>
    </footer>
  );
}
