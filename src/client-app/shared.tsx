import type { ReactNode } from "react";

export function PageHeader({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <header className="ca-page-header">
      <p className="ca-kicker">{label}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function SectionHeader({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <div className="ca-section-header">
      <h2>{title}</h2>
      {note}
    </div>
  );
}
