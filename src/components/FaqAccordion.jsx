import React, { useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import ScrollReveal from './ScrollReveal';

const FAQ_ITEMS = [
  {
    q: 'Livrez-vous dans les 58 wilayas d’Algérie et quels sont les délais ?',
    a: 'Oui, nous assurons la livraison dans les 58 wilayas, à domicile ou en point Stop Desk. Le délai moyen est de 48h à 72h ouvrées selon votre wilaya après confirmation téléphonique de votre commande.',
  },
  {
    q: 'Comment fonctionne le paiement à la livraison ?',
    a: 'Aucune carte bancaire n’est nécessaire. Vous commandez en quelques secondes sur le site et réglez le montant total en espèces directement au livreur lors de la réception de votre colis.',
  },
  {
    q: 'Vos bijoux résistent-ils à l’eau et gardent-ils leur éclat ?',
    a: 'Absolument. Nos pièces sont conçues en acier inoxydable de haute qualité, résistantes à l’eau (waterproof) et pensées pour résister au ternissement au quotidien tout en préservant leur brillance dorée.',
  },
  {
    q: 'Le coffret cadeau est-il réellement inclus gratuitement ?',
    a: 'Oui, chaque commande Aura Bijoux est soigneusement présentée dans un écrin/coffret cadeau luxe offert, prêt à offrir pour un anniversaire, une fête ou simplement pour vous faire plaisir.',
  },
  {
    q: 'Puis-je vérifier ma commande ou vous contacter avant l’expédition ?',
    a: 'Notre équipe vous contacte systématiquement par téléphone pour confirmer l’adresse, le mode de livraison et les détails de votre commande. Vous pouvez également nous joindre à tout moment sur WhatsApp ou Instagram.',
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-title">
      <div className="luxury-container">
        <ScrollReveal className="section-header">
          <div className="section-eyebrow">Questions Fréquentes</div>
          <h2 id="faq-title" className="section-title">
            Tout savoir avant de commander
          </h2>
          <div className="gold-divider" />
        </ScrollReveal>

        <ScrollReveal delay={100} className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div className={`faq-item ${isOpen ? 'open' : ''}`} key={item.q}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => toggle(idx)}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon-wrap" aria-hidden="true">
                    <PlusOutlined />
                  </span>
                </button>
                <div
                  id={`faq-panel-${idx}`}
                  role="region"
                  className="faq-panel"
                >
                  <div className="faq-panel-inner">
                    <p className="faq-answer">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
