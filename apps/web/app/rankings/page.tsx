"use client";

import { useMemo, useState } from "react";
import DemoShell from "../components/demo-shell";

const playerRankings = [
  { name: "Aarav Nair", team: "Mumbai Meteors", category: "Batting", format: "ODI", rating: 842, movement: "+2" },
  { name: "Devika Rao", team: "Chennai Cyclones", category: "All-rounder", format: "T20I", rating: 719, movement: "+1" },
  { name: "Ishan Verma", team: "Pune Panthers", category: "Bowling", format: "Test", rating: 781, movement: "−1" },
  { name: "Mira Sen", team: "Kolkata Knights", category: "Batting", format: "T20I", rating: 805, movement: "+3" },
  { name: "Kabir Das", team: "Bengaluru Blazers", category: "Bowling", format: "ODI", rating: 768, movement: "—" },
  { name: "Rohan Gill", team: "Hyderabad Hawks", category: "All-rounder", format: "ODI", rating: 732, movement: "+1" },
];

const teamRankings = [
  { team: "Mumbai Meteors", format: "T20I", rating: 274, position: 1 },
  { team: "Chennai Cyclones", format: "T20I", rating: 261, position: 2 },
  { team: "Pune Panthers", format: "ODI", rating: 116, position: 1 },
];

const records = [
  { title: "Highest team total", value: "218/4", detail: "Mumbai Meteors · Demo T20 Cup Final" },
  { title: "Most runs in a demo season", value: "684 runs", detail: "Aarav Nair · Demo T20 League" },
  { title: "Best bowling figures", value: "5/18", detail: "Ishan Verma · Demo One-Day Series" },
];

export default function RankingsPage() {
  const [format, setFormat] = useState("All");
  const [category, setCategory] = useState("All");
  const filteredRankings = useMemo(
    () => playerRankings.filter((entry) =>
      (format === "All" || entry.format === format) &&
      (category === "All" || entry.category === category)),
    [category, format],
  );

  return (
    <DemoShell>
      <section className="page-title-row">
        <div>
          <p className="eyebrow">STATS & HISTORY</p>
          <h1>Rankings & records</h1>
          <p className="section-intro">Explore sample player ratings, team tables, and tournament records.</p>
        </div>
        <span className="demo-tag">SIMULATED RANKINGS</span>
      </section>

      <section className="panel" aria-labelledby="player-rankings-heading">
        <div className="section-heading">
          <div><p className="eyebrow">PLAYER TABLE</p><h2 id="player-rankings-heading">Player rankings</h2></div>
          <span className="update-label">Demo update · Today</span>
        </div>
        <div className="filter-row">
          <label className="select-field">
            <span>Format</span>
            <select value={format} onChange={(event) => setFormat(event.target.value)}>
              <option>All</option><option>Test</option><option>ODI</option><option>T20I</option>
            </select>
          </label>
          <label className="select-field">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option>All</option><option>Batting</option><option>Bowling</option><option>All-rounder</option>
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table className="stats-table ranking-table">
            <thead><tr><th>Rank</th><th>Player</th><th>Team</th><th>Category</th><th>Format</th><th>Rating</th><th>Move</th></tr></thead>
            <tbody>
              {filteredRankings.map((entry, index) => (
                <tr key={`${entry.name}-${entry.format}`}>
                  <td>{index + 1}</td><th scope="row">{entry.name}</th><td>{entry.team}</td><td>{entry.category}</td><td>{entry.format}</td><td>{entry.rating}</td><td>{entry.movement}</td>
                </tr>
              ))}
              {filteredRankings.length === 0 && <tr><td colSpan={7}>No rankings match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" aria-labelledby="team-rankings-heading">
        <div className="section-heading">
          <div><p className="eyebrow">TEAM TABLE</p><h2 id="team-rankings-heading">Team rankings</h2></div>
          <span className="update-label">Demo update · Today</span>
        </div>
        <div className="table-scroll">
          <table className="stats-table ranking-table">
            <thead><tr><th>Rank</th><th>Team</th><th>Format</th><th>Rating</th><th>Source</th></tr></thead>
            <tbody>
              {teamRankings.map((entry) => (
                <tr key={`${entry.team}-${entry.format}`}>
                  <td>{entry.position}</td><th scope="row">{entry.team}</th><td>{entry.format}</td><td>{entry.rating}</td><td>Simulated demo</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" aria-labelledby="records-heading">
        <div className="section-heading">
          <div><p className="eyebrow">TOURNAMENT ARCHIVE</p><h2 id="records-heading">Historical records</h2></div>
        </div>
        <div className="record-grid">
          {records.map((record) => (
            <article className="record-card" key={record.title}>
              <p>{record.title}</p><strong>{record.value}</strong><span>{record.detail}</span>
            </article>
          ))}
        </div>
      </section>
    </DemoShell>
  );
}
