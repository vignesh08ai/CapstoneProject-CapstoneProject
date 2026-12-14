export type DemoTeam = {
  id: string;
  name: string;
  squad: string[];
};

export type DemoInnings = {
  runs: number;
  wickets: number;
  balls: number;
  allOut: boolean;
};

export type DemoFixture = {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  starts: string;
  status: "Completed" | "Live" | "Upcoming";
  homeInnings?: DemoInnings;
  awayInnings?: DemoInnings;
  winnerTeamId?: string;
  result?: "completed" | "tie" | "no-result";
  liveSummary?: string;
};

export type DemoSeries = {
  id: string;
  name: string;
  competition: string;
  format: string;
  oversPerInnings: number;
  status: string;
  teams: DemoTeam[];
  fixtures: DemoFixture[];
};

export const demoSeries: DemoSeries[] = [
  {
    id: "demo-t20-cup",
    name: "Demo T20 Cup",
    competition: "CricWorldz Demo Series",
    format: "T20",
    oversPerInnings: 20,
    status: "League stage",
    teams: [
      { id: "mumbai-meteors", name: "Mumbai Meteors", squad: ["Aarav Nair", "Nikhil Shah", "Reyansh Kulkarni", "Kabir Joshi", "Arjun Mehta"] },
      { id: "chennai-cyclones", name: "Chennai Cyclones", squad: ["Devika Rao", "Ira Krishnan", "Sanjay Iyer", "Mohan Das", "Kavin Menon"] },
      { id: "pune-panthers", name: "Pune Panthers", squad: ["Ishan Verma", "Ritvik Pawar", "Neel Bhat", "Samar Kale", "Vivek Soni"] },
      { id: "kolkata-knights", name: "Kolkata Knights", squad: ["Mira Sen", "Anaya Bose", "Rohan Gill", "Amit Dey", "Soham Roy"] },
    ],
    fixtures: [
      { id: "t20-01", homeTeamId: "mumbai-meteors", awayTeamId: "chennai-cyclones", starts: "Dec 10 · 7:30 PM", status: "Completed", homeInnings: { runs: 168, wickets: 6, balls: 120, allOut: false }, awayInnings: { runs: 160, wickets: 8, balls: 120, allOut: false }, winnerTeamId: "mumbai-meteors", result: "completed" },
      { id: "t20-02", homeTeamId: "pune-panthers", awayTeamId: "kolkata-knights", starts: "Dec 11 · 7:30 PM", status: "Completed", homeInnings: { runs: 145, wickets: 9, balls: 120, allOut: false }, awayInnings: { runs: 146, wickets: 5, balls: 116, allOut: false }, winnerTeamId: "kolkata-knights", result: "completed" },
      { id: "t20-03", homeTeamId: "mumbai-meteors", awayTeamId: "pune-panthers", starts: "Dec 12 · 3:00 PM", status: "Completed", homeInnings: { runs: 172, wickets: 5, balls: 120, allOut: false }, awayInnings: { runs: 170, wickets: 7, balls: 120, allOut: false }, winnerTeamId: "mumbai-meteors", result: "completed" },
      { id: "t20-04", homeTeamId: "chennai-cyclones", awayTeamId: "kolkata-knights", starts: "Dec 13 · 7:30 PM", status: "Completed", homeInnings: { runs: 181, wickets: 6, balls: 120, allOut: false }, awayInnings: { runs: 165, wickets: 8, balls: 120, allOut: false }, winnerTeamId: "chennai-cyclones", result: "completed" },
      { id: "t20-05", homeTeamId: "pune-panthers", awayTeamId: "chennai-cyclones", starts: "Today · 3:00 PM", status: "Live", liveSummary: "Pune Panthers 82/3 (11.2 ov) · demo match in progress" },
      { id: "t20-06", homeTeamId: "mumbai-meteors", awayTeamId: "kolkata-knights", starts: "Today · 7:30 PM", status: "Upcoming" },
    ],
  },
  {
    id: "demo-one-day-series",
    name: "Demo One-Day Series",
    competition: "CricWorldz Demo Series",
    format: "ODI",
    oversPerInnings: 50,
    status: "Series in progress",
    teams: [
      { id: "bluebay-xi", name: "Bluebay XI", squad: ["Tara Pillai", "Rohan Gill", "Ayan Bose", "Dev Shah", "Leela Nair"] },
      { id: "highland-united", name: "Highland United", squad: ["Ishan Verma", "Mira Sen", "Karan Das", "Nila Roy", "Om Patel"] },
      { id: "river-city", name: "River City", squad: ["Aarav Nair", "Anaya Bose", "Vikram Jain", "Sana Khan", "Jay Rao"] },
      { id: "desert-falcons", name: "Desert Falcons", squad: ["Devika Rao", "Neel Bhat", "Kabir Joshi", "Rhea Sen", "Arun Menon"] },
    ],
    fixtures: [
      { id: "odi-01", homeTeamId: "bluebay-xi", awayTeamId: "highland-united", starts: "Dec 11 · 1:30 PM", status: "Completed", homeInnings: { runs: 274, wickets: 8, balls: 300, allOut: false }, awayInnings: { runs: 249, wickets: 9, balls: 300, allOut: false }, winnerTeamId: "bluebay-xi", result: "completed" },
      { id: "odi-02", homeTeamId: "river-city", awayTeamId: "desert-falcons", starts: "Dec 12 · 1:30 PM", status: "Completed", homeInnings: { runs: 231, wickets: 10, balls: 300, allOut: true }, awayInnings: { runs: 232, wickets: 6, balls: 276, allOut: false }, winnerTeamId: "desert-falcons", result: "completed" },
      { id: "odi-03", homeTeamId: "bluebay-xi", awayTeamId: "river-city", starts: "Tomorrow · 1:30 PM", status: "Upcoming" },
      { id: "odi-04", homeTeamId: "highland-united", awayTeamId: "desert-falcons", starts: "Dec 17 · 1:30 PM", status: "Upcoming" },
    ],
  },
];

export type Standing = {
  teamId: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  points: number;
  runsScored: number;
  ballsFaced: number;
  runsConceded: number;
  ballsBowled: number;
  netRunRate: number;
};

export function calculateStandings(series: DemoSeries): Standing[] {
  const standings = new Map<string, Standing>(
    series.teams.map((team) => [
      team.id,
      {
        teamId: team.id,
        played: 0,
        won: 0,
        lost: 0,
        tied: 0,
        noResult: 0,
        points: 0,
        runsScored: 0,
        ballsFaced: 0,
        runsConceded: 0,
        ballsBowled: 0,
        netRunRate: 0,
      },
    ]),
  );
  const quotaBalls = series.oversPerInnings * 6;

  for (const fixture of series.fixtures) {
    if (fixture.status !== "Completed" || !fixture.result) continue;

    const home = standings.get(fixture.homeTeamId);
    const away = standings.get(fixture.awayTeamId);
    if (!home || !away) continue;

    home.played += 1;
    away.played += 1;

    if (fixture.result === "no-result") {
      home.noResult += 1;
      away.noResult += 1;
      home.points += 1;
      away.points += 1;
      continue;
    }

    if (fixture.result === "tie") {
      home.tied += 1;
      away.tied += 1;
      home.points += 1;
      away.points += 1;
    } else if (fixture.winnerTeamId === home.teamId) {
      home.won += 1;
      away.lost += 1;
      home.points += 2;
    } else if (fixture.winnerTeamId === away.teamId) {
      away.won += 1;
      home.lost += 1;
      away.points += 2;
    }

    if (!fixture.homeInnings || !fixture.awayInnings) continue;
    const homeBalls = fixture.homeInnings.allOut ? quotaBalls : fixture.homeInnings.balls;
    const awayBalls = fixture.awayInnings.allOut ? quotaBalls : fixture.awayInnings.balls;

    home.runsScored += fixture.homeInnings.runs;
    home.ballsFaced += homeBalls;
    home.runsConceded += fixture.awayInnings.runs;
    home.ballsBowled += awayBalls;

    away.runsScored += fixture.awayInnings.runs;
    away.ballsFaced += awayBalls;
    away.runsConceded += fixture.homeInnings.runs;
    away.ballsBowled += homeBalls;
  }

  return [...standings.values()]
    .map((standing) => ({
      ...standing,
      netRunRate: standing.ballsFaced > 0 && standing.ballsBowled > 0
        ? standing.runsScored / (standing.ballsFaced / 6) -
          standing.runsConceded / (standing.ballsBowled / 6)
        : 0,
    }))
    .sort((left, right) => right.points - left.points || right.netRunRate - left.netRunRate);
}

