"use client";

import { useMemo, useState } from "react";
import DemoShell from "../components/demo-shell";

type FormatStats = { format: string; average: string; matches: number; recent: string };
type Profile = {
  name: string;
  kind: "Player" | "Team";
  role: string;
  region: string;
  stats: FormatStats[];
  form: string;
};

const profiles: Profile[] = [
  {
    name: "Aarav Nair",
    kind: "Player",
    role: "Top-order batter",
    region: "Mumbai Meteors",
    stats: [
      { format: "Test", average: "42.8", matches: 18, recent: "84, 12, 56" },
      { format: "ODI", average: "47.3", matches: 42, recent: "31, 102, 67" },
      { format: "T20I", average: "34.6", matches: 36, recent: "72, 18, 44" },
    ],
    form: "Strong recent form",
  },
  {
    name: "Devika Rao",
    kind: "Player",
    role: "All-rounder",
    region: "Chennai Cyclones",
    stats: [
      { format: "Test", average: "36.2", matches: 12, recent: "39, 61, 8" },
      { format: "ODI", average: "41.7", matches: 29, recent: "55, 24, 81" },
      { format: "T20I", average: "29.5", matches: 44, recent: "33, 6, 58" },
    ],
    form: "Consistent in recent matches",
  },
  {
    name: "Mumbai Meteors",
    kind: "Team",
    role: "Franchise team",
    region: "Demo T20 League",
    stats: [
      { format: "Test", average: "—", matches: 0, recent: "No demo matches" },
      { format: "ODI", average: "—", matches: 0, recent: "No demo matches" },
      { format: "T20I", average: "—", matches: 0, recent: "W, W, L" },
    ],
    form: "2 wins in the last 3 demo matches",
  },
  {
    name: "Chennai Cyclones",
    kind: "Team",
    role: "Franchise team",
    region: "Demo T20 League",
    stats: [
      { format: "Test", average: "—", matches: 0, recent: "No demo matches" },
      { format: "ODI", average: "—", matches: 0, recent: "No demo matches" },
      { format: "T20I", average: "—", matches: 0, recent: "L, W, W" },
    ],
    form: "2 wins in the last 3 demo matches",
  },
];

export default function ProfilesPage() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const filteredProfiles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return profiles.filter((profile) => {
      const matchesQuery = !normalized || `${profile.name} ${profile.role} ${profile.region}`.toLowerCase().includes(normalized);
      return matchesQuery && (kind === "All" || profile.kind === kind);
    });
  }, [kind, query]);

  return (
    <DemoShell>
      <section className="page-title-row">
        <div>
          <p className="eyebrow">PLAYER & TEAM DIRECTORY</p>
          <h1>Profiles</h1>
          <p className="section-intro">Search demo profiles, career averages, and recent form.</p>
        </div>
        <span className="demo-tag">SIMULATED PROFILES</span>
      </section>

      <section className="filter-bar" aria-label="Profile search and filters">
        <label className="search-field">
          <span>Search profiles</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a player or team"
          />
        </label>
        <label className="select-field">
          <span>Profile type</span>
          <select value={kind} onChange={(event) => setKind(event.target.value)}>
            <option>All</option>
            <option>Player</option>
            <option>Team</option>
          </select>
        </label>
      </section>

      <p className="result-count" aria-live="polite">
        {filteredProfiles.length} {filteredProfiles.length === 1 ? "profile" : "profiles"} found
      </p>

      {filteredProfiles.length ? (
        <section className="profile-grid" aria-label="Search results">
          {filteredProfiles.map((profile) => (
            <article className="profile-card" key={profile.name}>
              <div className="profile-card-heading">
                <span className={`profile-avatar ${profile.kind === "Team" ? "team-avatar" : ""}`} aria-hidden="true">
                  {profile.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                </span>
                <div>
                  <span className="profile-kind">{profile.kind}</span>
                  <h2>{profile.name}</h2>
                  <p>{profile.role} · {profile.region}</p>
                </div>
              </div>
              <div className="form-note"><strong>Recent form:</strong> {profile.form}</div>
              <div className="table-scroll">
                <table className="stats-table">
                  <thead><tr><th>Format</th><th>Avg.</th><th>Matches</th><th>Recent</th></tr></thead>
                  <tbody>
                    {profile.stats.map((stat) => (
                      <tr key={stat.format}>
                        <th scope="row">{stat.format}</th>
                        <td>{stat.average}</td>
                        <td>{stat.matches}</td>
                        <td>{stat.recent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state" aria-live="polite">
          <h2>No matching profiles</h2>
          <p>Try a different name or change the profile type filter.</p>
        </section>
      )}
    </DemoShell>
  );
}
