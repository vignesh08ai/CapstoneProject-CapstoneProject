import Link from "next/link";
import type { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Scores" },
  { href: "/series", label: "Series" },
  { href: "/profiles", label: "Profiles" },
  { href: "/rankings", label: "Rankings & records" },
  { href: "/news", label: "News" },
  { href: "/alerts", label: "Alerts" },
];

export default function DemoShell({ children }: { children: ReactNode }) {
  return (
    <main className="page-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="CricWorldz home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>CricWorldz</span>
        </Link>
        <span className="header-caption">Cricket, at a glance</span>
      </header>

      <section className="demo-notice" aria-label="Demo data notice">
        <span className="demo-pulse" aria-hidden="true" />
        <div>
          <strong>DEMO MODE · SIMULATED DATA</strong>
          <p>Fictional players, scores, series, rankings, articles, and preferences — not live data or active notifications.</p>
        </div>
      </section>

      <nav className="main-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <Link className="nav-link" href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      {children}

      <footer className="page-footer">
        <span>CricWorldz</span>
        <span>Fictional demo content · Not for live score reporting</span>
      </footer>
    </main>
  );
}
