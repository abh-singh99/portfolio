// One section heading. Each line is its own block, so a phrase breaks where the
// copy says and not where the measure falls.
export function SectionHeading({ id, lines, className = '' }: { id: string; lines: readonly string[]; className?: string }) {
  return (
    <h2 id={id} data-rise className={`font-display text-section font-semibold text-fg-hi ${className}`}>
      {lines.map((l) => (
        <span key={l} className="block">
          {l}{' '}
        </span>
      ))}
    </h2>
  );
}
