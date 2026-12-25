import { ASSETS, CONTACT_INFO, LIVE_AUCTIONS } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

export function LiveAuctionsSection() {
  const consignUrl = `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Hola José Arcia, me interesa consignar o subastar mi guitarra en Luthier Arcia.'
  )}`;

  return (
    <section id="subastas" className="auctions-section">
      <div className="container">
        <div className="auctions-grid">
          <div className="auctions-media-card">
            <ResilientImage
              src={ASSETS.joseTuning}
              alt="José Arcia ajustando e inspeccionando una guitarra Stratocaster Sunburst en su taller de Ciudad de Panamá"
              className="auctions-img"
              fallbackTitle="José Arcia · Taller Oficial"
            />
            <div className="auctions-media-caption">
              <span>{CONTACT_INFO.luthierName}</span>
              <span aria-hidden="true">·</span>
              <span>{CONTACT_INFO.city}</span>
            </div>
          </div>

          <div className="auctions-copy">
            <p className="eyebrow-text">
              Subastas Verificadas · Consignación y Protocolo Antifraude
            </p>
            <h2 className="section-title">Subastas blindadas y trato directo.</h2>
            <p className="section-sub">
              Cada instrumento pasa por revisión en banco de luthería antes de
              salir a puja o consignación. Verificación de identidad, contrato
              firmado y entrega segura en Ciudad de Panamá.
            </p>

            <div className="auctions-list">
              {LIVE_AUCTIONS.map((auction) => {
                const bidUrl = `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
                  `Hola José Arcia, quiero consultar o pujar en la subasta: ${auction.title} (base $${auction.startingBid}).`
                )}`;
                return (
                  <div key={auction.id} className="auction-row">
                    <div className="auction-row-info">
                      <h3 className="auction-row-title">{auction.title}</h3>
                      <p className="auction-row-meta">
                        {auction.condition} · {auction.notes}
                      </p>
                    </div>
                    <div className="auction-row-action">
                      <span className="auction-price">
                        Desde ${auction.startingBid}
                      </span>
                      <a
                        href={bidUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="auction-link"
                      >
                        Pujar →
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="auctions-cta-row">
              <a
                href={consignUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                Consignar mi Guitarra
              </a>
              <span className="auctions-promo-note">
                10 % de descuento en tu primera compra con código{' '}
                <strong>ARCIA-10</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
