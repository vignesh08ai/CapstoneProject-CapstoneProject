import Link from "next/link";
import DemoShell from "../components/demo-shell";
import { demoSeries } from "../lib/demo-series";

export default function SeriesHubPage() {
  return (
    <DemoShell>
      <section className="page-title-row">
        <div>
          <p className="eyebrow">TOURNAMENTS & SERIES</p>
          <h1>Series hub</h1>
          <p className="section-intro">Fixtures, squads, standings, and sample Net Run Rate calculations in one place.</p>
        </div>
        <span className="demo-tag">SIMULATED SERIES</span>
      </section>

      <section className="series-grid" aria-label="Available demo series">
        {demoSeries.map((series) => {
          const nextFixture = series.fixtures.find((fixture) => fixture.status !== "Completed");
          return (
            <article className="series-card" key={series.id}>
              <div className="series-card-top">
                <span className="format-badge">{series.format}</span>
                <span className="series-status">{series.status}</span>
              </div>
              <p className="eyebrow">{series.competition}</p>
              <h2>{series.name}</h2>
              <p className="series-meta">{series.teams.length} teams · {series.fixtures.length} fixtures · {series.format}</p>
              {nextFixture && (
                <p className="next-fixture">
                  Next: {series.teams.find((team) => team.id === nextFixture.homeTeamId)?.name}
                  {" vs "}
                  {series.teams.find((team) => team.id === nextFixture.awayTeamId)?.name}
                </p>
              )}
              <Link className="series-link" href={`/series/${series.id}`}>
                Open series hub <span aria-hidden="true">→</span>
              </Link>
            </article>
          );
        })}
      </section>
    </DemoShell>
  );
}
