const demoMatch = {
  competition: "CricWorldz Demo Series · Match 4",
  venue: "Sample Cricket Ground",
  status: "INNINGS BREAK",
  home: { name: "Mumbai Meteors", short: "MM", score: "168/6", overs: "20.0 overs" },
  away: { name: "Chennai Cyclones", short: "CC", score: "92/2", overs: "10.4 overs" },
  target: "Target 169 · 77 runs needed from 56 balls",
  runRate: "Required run rate 8.25",
};

const fixtures = [
  {
    time: "Today · 7:30 PM",
    competition: "Demo T20 Cup",
    matchup: "Pune Panthers vs Kolkata Knights",
    state: "UPCOMING",
  },
  {
    time: "Tomorrow · 3:00 PM",
    competition: "Demo One-Day Series",
    matchup: "Bengaluru Blazers vs Hyderabad Hawks",
    state: "UPCOMING",
  },
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="CricWorldz home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>CricWorldz</span>
        </a>
        <span className="header-caption">Cricket, at a glance</span>
      </header>

      <section className="demo-notice" aria-label="Demo data notice">
        <span className="demo-pulse" aria-hidden="true" />
        <div>
          <strong>DEMO MODE · SIMULATED DATA</strong>
          <p>These fictional scores and fixtures are examples only — they are not live match data.</p>
        </div>
      </section>

      <section className="welcome-row">
        <div>
          <p className="eyebrow">DEMO MATCH DAY</p>
          <h1>Today in cricket</h1>
          <p className="section-intro">A preview of the CricWorldz match experience.</p>
        </div>
        <span className="timezone-note">Times shown in your local timezone</span>
      </section>

      <div className="content-grid">
        <section className="primary-column" aria-labelledby="live-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">MATCH CENTER</p>
              <h2 id="live-heading">Featured match</h2>
            </div>
            <span className="demo-tag">DEMO</span>
          </div>

          <article className="match-card">
            <div className="match-card-top">
              <div>
                <p className="competition">{demoMatch.competition}</p>
                <p className="venue">{demoMatch.venue}</p>
              </div>
              <span className="match-status">{demoMatch.status}</span>
            </div>

            <div className="scoreboard">
              <div className="team-row">
                <span className="team-badge">{demoMatch.home.short}</span>
                <span className="team-name">{demoMatch.home.name}</span>
                <span className="team-score">{demoMatch.home.score}</span>
                <span className="team-overs">{demoMatch.home.overs}</span>
              </div>
              <div className="team-row batting">
                <span className="team-badge">{demoMatch.away.short}</span>
                <span className="team-name">{demoMatch.away.name}</span>
                <span className="team-score">{demoMatch.away.score}</span>
                <span className="team-overs">{demoMatch.away.overs}</span>
              </div>
            </div>

            <div className="match-summary">
              <strong>{demoMatch.target}</strong>
              <span>{demoMatch.runRate}</span>
            </div>

            <div className="match-details">
              <div>
                <p className="eyebrow">LAST BALL</p>
                <p><strong>10.4</strong> · Single to deep cover</p>
              </div>
              <div>
                <p className="eyebrow">RECENT BALLS</p>
                <div className="ball-list" aria-label="Recent simulated deliveries">
                  <span>1</span><span>0</span><span className="boundary">4</span><span>1</span><span className="wicket">W</span><span>1</span>
                </div>
              </div>
            </div>
          </article>

          <section className="commentary-card" aria-labelledby="commentary-heading">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">BALL BY BALL</p>
                <h2 id="commentary-heading">Demo commentary</h2>
              </div>
              <span className="feed-label">SAMPLE FEED</span>
            </div>
            <ol className="commentary-list">
              <li><span className="over">10.4</span><span><strong>1 run</strong><br />Worked through the leg side; the batters rotate strike.</span><span className="event-pill">RUN</span></li>
              <li><span className="over">10.3</span><span><strong>Wicket</strong><br />Taken safely at cover. A fictional dismissal in this demo.</span><span className="event-pill wicket-pill">WICKET</span></li>
              <li><span className="over">10.2</span><span><strong>4 runs</strong><br />Driven firmly through the covers to the boundary.</span><span className="event-pill boundary-pill">FOUR</span></li>
            </ol>
          </section>
        </section>

        <aside className="side-column">
          <section className="upcoming-card" aria-labelledby="upcoming-heading">
            <div className="section-heading compact">
              <div>
                <p className="eyebrow">WHAT&apos;S NEXT</p>
                <h2 id="upcoming-heading">Upcoming fixtures</h2>
              </div>
            </div>
            <ul className="fixture-list">
              {fixtures.map((fixture) => (
                <li key={fixture.matchup} className="fixture">
                  <span className="fixture-state">{fixture.state}</span>
                  <p className="fixture-competition">{fixture.competition}</p>
                  <p className="fixture-matchup">{fixture.matchup}</p>
                  <p className="fixture-time">{fixture.time}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="setup-card" aria-labelledby="setup-heading">
            <span className="setup-icon" aria-hidden="true">i</span>
            <div>
              <h2 id="setup-heading">Want real match data?</h2>
              <p>Live scores will appear after an approved cricket data provider is configured. This demo does not connect to a live feed.</p>
            </div>
          </section>
        </aside>
      </div>

      <footer className="page-footer">
        <span>CricWorldz</span>
        <span>Fictional demo content · Not for live score reporting</span>
      </footer>
    </main>
  );
}
