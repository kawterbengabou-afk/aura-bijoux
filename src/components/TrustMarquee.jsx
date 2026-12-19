import React from 'react';

const RIBBON_ITEMS = [
  'Acier Inoxydable',
  "Résistant à l'eau",
  'Coffret Cadeau Offert',
  'Livraison 58 Wilayas',
  'Paiement à la livraison',
  'Finitions Haute Joaillerie',
];

function MarqueeGroup({ ariaHidden = false }) {
  return (
    <div className="marquee-group" aria-hidden={ariaHidden}>
      {RIBBON_ITEMS.map((label) => (
        <span className="marquee-item" key={`${ariaHidden ? 'dup' : 'main'}-${label}`}>
          <span>{label}</span>
          <span className="marquee-diamond" />
        </span>
      ))}
    </div>
  );
}

export default function TrustMarquee() {
  return (
    <div className="marquee-ribbon" aria-label="Garanties Aura Bijoux">
      <div className="marquee-track">
        <MarqueeGroup />
        <MarqueeGroup ariaHidden />
      </div>
    </div>
  );
}
