type ConsoleHeaderProps = {
  siteName: string;
  totalCars: number;
  actionHref: string;
  actionLabel: string;
};

function countLine(totalCars: number): string {
  if (totalCars === 1) return "1 unidad publicada";
  return `${totalCars} unidades publicadas`;
}

export function ConsoleHeader({
  siteName,
  totalCars,
  actionHref,
  actionLabel,
}: ConsoleHeaderProps) {
  return (
    <header className="cs-header">
      <div className="cs-container cs-header__row">
        <a className="cs-wordmark" href="/">
          {siteName}
        </a>
        <p className="cs-header__meta">{countLine(totalCars)}</p>
        <a className="cs-action cs-action--quiet" href={actionHref}>
          {actionLabel}
        </a>
      </div>
    </header>
  );
}
