'use client';

/** Fired with a project's slug; SelectedWork opens that project and scrolls to it. */
export const OPEN_PROJECT = 'portfolio:open-project';

// A project's name inside running text. Without script it still reaches the list.
export function ProjectJump({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <a
      href="#work"
      onClick={(e) => {
        e.preventDefault();
        // Lenis follows anchor clicks from window even when prevented.
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent(OPEN_PROJECT, { detail: slug }));
      }}
      className="rounded font-semibold text-fg-hi underline decoration-2 underline-offset-4 hover:text-flame"
    >
      {children}
    </a>
  );
}
