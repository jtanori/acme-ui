export function SectionHeading({
  id,
  title,
  className = "mb-3 text-xl font-semibold tracking-tight",
}: {
  id: string;
  title: string;
  className?: string;
}) {
  return (
    <h2 id={id} className={className}>
      {title}
      <a
        className="heading-anchor"
        href={`#${id}`}
        aria-label="Enlace permanente a este título"
        title="Enlace permanente"
      >
        #
      </a>
      <button
        type="button"
        className="heading-copy"
        data-heading-copy={id}
        aria-label="Copiar enlace al título"
        title="Copiar enlace"
      >
        <svg
          className="heading-copy-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        <svg
          className="heading-copied-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </button>
    </h2>
  );
}
