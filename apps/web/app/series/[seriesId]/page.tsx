import Link from "next/link";
import { notFound } from "next/navigation";
import DemoShell from "../../components/demo-shell";
import { calculateStandings, demoSeries } from "../../lib/demo-series";

export function generateStaticParams() {
  return demoSeries.map((series) => ({ seriesId: series.id }));
}

export default async function SeriesDetailPage({
  params,
}: {
  params: Promise<{ seriesId: string }>;
}) {
  const { seriesId } = await params;
  const series = demoSeries.find((item) => item.id === seriesId);
  if (!series) notFound();

  const standings = calculateStandings(series);
  const teamNames = new Map(series.teams.map((team) => [team.id, team.name]));

  return (
    <DemoShell>
      <section className="page-title-row">
        <div>
          <p className="eyebrow">{series.competition.toUpperCase()} · {series.format}</p>
          <h1>{series.name}</h1>
          <p className="section-intro">{series.status} · {series.teams.length} participating squads</p>
        </div>
        <Link className="back-link" href="/series">← All series</Link>
      </section>

      <section className="panel" aria-labelledby="standings-heading">
        <div className="section-heading">
          <div><p className="eyebrow">LIVE TABLE · DEMO RESULTS</p><h2 id="standings-heading">Points table</h2></div>
          <span className="update-label">Points: win 2 · tie/no result 1</span>
        </div>
        <div className="table-scroll">
          <table className="stats-table ranking-table">
            <caption className="table-caption">
              NRR = runs scored per over − runs conceded per over. All-out innings count the full {series.oversPerInnings}-over quota.
            </caption>
            <thead>
              <tr><th>Pos</th><th>Team</th><th>Played</th><th>Won</th><th>Lost</th><th>Tied</th><th>NR</th><th>Points</th><th>NRR</th></tr>
            </thead>
            <tbody>
              {standings.map((standing, index) => (
                <tr key={standing.teamId}>
                  <td>{index + 1}</td>
                  <th scope="row">{teamNames.get(standing.teamId)}</th>
                  <td>{standing.played}</td><td>{standing.won}</td><td>{standing.lost}</td>
                  <td>{standing.tied}</td><td>{standing.noResult}</td><td>{standing.points}</td>
                  <td className={standing.netRunRate >= 0 ? "positive-nrr" : "negative-nrr"}>
                    {standing.netRunRate > 0 ? "+" : ""}{standing.netRunRate.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" aria-labelledby="fixtures-heading">
        <div className="section-heading">
          <div><p className="eyebrow">MATCH SCHEDULE</p><h2 id="fixtures-heading">Fixtures & results</h2></div>
        </div>
        <div className="series-fixtures">
          {series.fixtures.map((fixture) => (
            <article className="series-fixture" key={fixture.id}>
              <div className="series-fixture-meta">
                <span className={`fixture-status ${fixture.status.toLowerCase()}`}>{fixture.status}</span>
                <span>{fixture.starts}</span>
              </div>
              <h3>{teamNames.get(fixture.homeTeamId)} <span>vs</span> {teamNames.get(fixture.awayTeamId)}</h3>
              {fixture.status === "Completed" && fixture.homeInnings && fixture.awayInnings ? (
                <p className="fixture-scoreline">
                  {fixture.homeInnings.runs}/{fixture.homeInnings.wickets} ({formatOvers(fixture.homeInnings.balls)}
                  {fixture.homeInnings.allOut ? ", all out" : ""}) · {fixture.awayInnings.runs}/{fixture.awayInnings.wickets}
                  {" "}({formatOvers(fixture.awayInnings.balls)}{fixture.awayInnings.allOut ? ", all out" : ""})
                </p>
              ) : fixture.liveSummary ? (
                <p className="fixture-scoreline live-summary">{fixture.liveSummary}</p>
              ) : (
                <p className="fixture-scoreline">Start time: {fixture.starts}</p>
              )}
              {fixture.winnerTeamId && <p className="fixture-result">{teamNames.get(fixture.winnerTeamId)} won · demo result</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="squads-heading">
        <div className="section-heading">
          <div><p className="eyebrow">PARTICIPATING TEAMS</p><h2 id="squads-heading">Squads</h2></div>
        </div>
        <div className="squad-grid">
          {series.teams.map((team) => (
            <article className="squad-card" key={team.id}>
              <h3>{team.name}</h3>
              <ul>{team.squad.map((player) => <li key={player}>{player}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>
    </DemoShell>
  );
}

function formatOvers(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6} ov`;
}
