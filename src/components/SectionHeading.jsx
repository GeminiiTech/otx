/**
 * Two-tone heading used across pages.
 * Renders: <soft><strong> — line
 * e.g. <SectionHeading soft="ABOUT" strong="US" />
 */
export default function SectionHeading({ soft, strong, align = 'center', line = true, className = '' }) {
  return (
    <h2
      className={`section-heading ${align === 'left' ? 'section-heading--left' : ''} ${className}`}
    >
      <span className="h-soft">{soft}</span>
      <span className="h-strong">{strong}</span>
      {line && <span className="h-line" aria-hidden="true" />}
    </h2>
  );
}
