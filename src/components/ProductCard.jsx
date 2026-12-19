import React from 'react';
import { Button } from 'antd';
import { ShoppingOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/mockData';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const goToDetail = () => {
    navigate(`/produit/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap" onClick={goToDetail}>
        <img src={product.image_url} alt={product.name} loading="lazy" />
        <span className={`product-badge ${product.in_stock ? 'in-stock' : 'out-stock'}`}>
          {product.in_stock ? 'En stock' : 'Rupture de stock'}
        </span>
      </div>

      <div className="product-card-body">
        <span className="product-category-label">{product.category}</span>
        <h3 className="product-title" onClick={goToDetail}>
          {product.name}
        </h3>
        <div className="product-meta-line">
          {product.waterproof ? 'Waterproof' : 'Finition luxe'}
          {product.gift_box_included ? ' · Coffret inclus' : ''}
        </div>

        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
            <span className="product-compare-price">
              {formatPrice(product.compare_at_price)}
            </span>
          )}
        </div>

        <div className="product-card-actions">
          <Button
            type="primary"
            block
            disabled={!product.in_stock}
            icon={<ShoppingOutlined />}
            onClick={() => addToCart(product, 1, true)}
          >
            {product.in_stock ? 'Ajouter' : 'Épuisé'}
          </Button>
          <Button icon={<EyeOutlined />} onClick={goToDetail} aria-label="Voir les détails" />
        </div>
      </div>
    </article>
  );
}
