import React, { useEffect, useRef, useState } from 'react';

function AnimatedNumber({ target, suffix = '', duration = 1100, start }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!start) return undefined;
    let frameId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [target, duration, start]);

  return (
    <>
      {display}
      {suffix && <span>{suffix}</span>}
    </>
  );
}

export default function KpiHighlights() {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="kpi-strip-section" aria-label="Chiffres clés">
      <div className="luxury-container">
        <div className="kpi-highlights-grid">
          <div className="kpi-highlight-card">
            <div className="kpi-highlight-value">
              <AnimatedNumber target={58} start={inView} /> <span>Wilayas</span>
            </div>
            <div className="kpi-highlight-label">Livraison Nationale</div>
            <div className="kpi-highlight-sub">À domicile ou Stop Desk</div>
          </div>

          <div className="kpi-highlight-card">
            <div className="kpi-highlight-value">
              48h–<span>72h</span>
            </div>
            <div className="kpi-highlight-label">Expédition Rapide</div>
            <div className="kpi-highlight-sub">Traitement &amp; suivi prioritaire</div>
          </div>

          <div className="kpi-highlight-card">
            <div className="kpi-highlight-value">
              <AnimatedNumber target={100} suffix="%" start={inView} />
            </div>
            <div className="kpi-highlight-label">Acier Inoxydable</div>
            <div className="kpi-highlight-sub">Waterproof &amp; anti-ternissement</div>
          </div>

          <div className="kpi-highlight-card">
            <div className="kpi-highlight-value">
              0 <span>DA</span>
            </div>
            <div className="kpi-highlight-label">Coffret Cadeau Offert</div>
            <div className="kpi-highlight-sub">Inclus avec chaque commande</div>
          </div>
        </div>
      </div>
    </section>
  );
}
