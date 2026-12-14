"use client";

import { useState } from "react";
import DemoShell from "../components/demo-shell";

const alertTypes = [
  { id: "match-start", label: "Match start", detail: "When a selected match begins" },
  { id: "toss", label: "Toss", detail: "Toss result and elected option" },
  { id: "wicket", label: "Wickets", detail: "Each wicket in a selected match" },
  { id: "fifty", label: "50-run milestone", detail: "When a batter reaches 50" },
  { id: "century", label: "100-run milestone", detail: "When a batter reaches 100" },
  { id: "result", label: "Match result", detail: "Final result and match end" },
];

export default function AlertsPage() {
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["wicket", "century", "result"]);
  const [team, setTeam] = useState("Mumbai Meteors");
  const [match, setMatch] = useState("Mumbai Meteors vs Chennai Cyclones");
  const [saved, setSaved] = useState(false);

  function toggleAlert(id: string) {
    setSaved(false);
    setSelectedTypes((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <DemoShell>
      <section className="page-title-row">
        <div>
          <p className="eyebrow">PERSONALIZED UPDATES</p>
          <h1>Match alerts</h1>
          <p className="section-intro">Choose the demo events you would follow for a team or match.</p>
        </div>
        <span className="demo-tag">DEMO PREFERENCES</span>
      </section>

      <section className="alert-layout">
        <form
          className="panel alert-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(true);
          }}
        >
          <div className="section-heading">
            <div><p className="eyebrow">YOUR DEMO SETUP</p><h2>Choose what matters</h2></div>
          </div>

          <div className="form-fields">
            <label className="select-field">
              <span>Follow a team</span>
              <select value={team} onChange={(event) => { setTeam(event.target.value); setSaved(false); }}>
                <option>Mumbai Meteors</option>
                <option>Chennai Cyclones</option>
                <option>Pune Panthers</option>
                <option>Kolkata Knights</option>
              </select>
            </label>
            <label className="select-field">
              <span>Or choose a match</span>
              <select value={match} onChange={(event) => { setMatch(event.target.value); setSaved(false); }}>
                <option>Mumbai Meteors vs Chennai Cyclones</option>
                <option>Pune Panthers vs Kolkata Knights</option>
                <option>Bengaluru Blazers vs Hyderabad Hawks</option>
              </select>
            </label>
          </div>

          <fieldset className="alert-options">
            <legend>Notify me about</legend>
            {alertTypes.map((alert) => (
              <label className="alert-option" key={alert.id}>
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(alert.id)}
                  onChange={() => toggleAlert(alert.id)}
                />
                <span><strong>{alert.label}</strong><small>{alert.detail}</small></span>
              </label>
            ))}
          </fieldset>

          <button className="primary-button" type="submit">Save demo preferences</button>
          {saved && (
            <p className="save-message" role="status">
              Demo preferences saved for this page session. No account data was stored and no notification was sent.
            </p>
          )}
        </form>

        <aside className="panel alert-explainer">
          <p className="eyebrow">IMPORTANT</p>
          <h2>Notifications are not connected yet</h2>
          <p>This prototype lets you try the preference controls, but it does not subscribe an account or deliver push notifications.</p>
          <ul>
            <li>Sign-in and saved preferences are not available in this demo.</li>
            <li>Selections stay in this page session only.</li>
            <li>Live team and match alerts require an approved data feed and notification service.</li>
          </ul>
        </aside>
      </section>
    </DemoShell>
  );
}
