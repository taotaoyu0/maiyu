import Link from "next/link";

type PagePlaceholderProps = {
  step: string;
  eyebrow: string;
  title: string;
  description: string;
};

export function PagePlaceholder({ step, eyebrow, title, description }: PagePlaceholderProps) {
  return (
    <main className="container placeholder-main">
      <section className="placeholder-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
      <section className="route-card" aria-label="Page foundation status">
        <span className="route-step">{step}</span>
        <div>
          <h2>Page route connected.</h2>
          <p>This placeholder confirms the navigation and responsive layout. Its dedicated content will be added in the corresponding step.</p>
        </div>
      </section>
      <Link className="text-link" href="/">← Back to homepage</Link>
    </main>
  );
}
