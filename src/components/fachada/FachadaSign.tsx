interface FachadaSignProps {
  siteName: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  email?: string;
  socials: Array<{ label: string; href: string }>;
  brands: Array<{ id: string; name: string }>;
}

export function FachadaSign({
  siteName,
  phoneDisplay,
  telHref,
  whatsappHref,
  email,
  socials,
  brands,
}: FachadaSignProps) {
  return (
    <header className="dt-sign dt-corrugated">
      <div className="dt-container">
        <div className="dt-sign-top">
          <a className="dt-lockup" href="/" aria-label={siteName}>
            <span className="dt-monogram" aria-hidden="true">
              DT
            </span>
            <span className="dt-plate">Automotores</span>
          </a>
        </div>
        <p className="dt-brands">
          <span className="dt-brands-tag">Marcas del stock</span>
          {brands.map((brand) => (
            <span key={brand.id}>{brand.name}</span>
          ))}
        </p>
        <p className="dt-contact">
          <a className="dt-contact-phone" href={telHref}>
            {phoneDisplay}
          </a>
          <a href={whatsappHref}>WhatsApp</a>
          {email ? <a href={`mailto:${email}`}>{email}</a> : null}
          {socials.map((social) => (
            <a key={social.label} href={social.href}>
              {social.label}
            </a>
          ))}
        </p>
      </div>
    </header>
  );
}
