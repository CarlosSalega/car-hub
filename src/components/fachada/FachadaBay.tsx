interface FachadaBayProps {
  siteName: string;
  addressDisplay: string;
}

export function FachadaBay({ siteName, addressDisplay }: FachadaBayProps) {
  return (
    <section aria-label="El vano" className="dt-bay">
      <div className="dt-bay-frame">
        <div className="dt-pillar" aria-hidden="true" />
        <figure className="dt-opening">
          <img
            src="/hero.jpg"
            alt={`El salón de ${siteName}`}
            width={1920}
            height={1080}
            fetchPriority="high"
          />
          <figcaption className="dt-bay-plate">
            <span>{addressDisplay}</span>
            <span>{siteName}</span>
          </figcaption>
        </figure>
        <div className="dt-pillar" aria-hidden="true" />
      </div>
    </section>
  );
}
