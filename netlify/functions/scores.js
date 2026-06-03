export default async (request, context) => {
  const API_TOKEN = "5d707e3efbc449ebaf21706699944a9b";
  const API_URL = "https://api.football-data.org/v4/competitions/WC/matches?season=2026";

  try {
    const response = await fetch(API_URL, {
      headers: { "X-Auth-Token": API_TOKEN },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `API error: ${response.status}` }),
        { status: response.status, headers: { "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();

    // Pull out just what the app needs — id, status, home score, away score
    const matches = (data.matches || []).map(m => ({
      id: m.id,
      utcDate: m.utcDate,
      status: m.status,
      homeTeam: m.homeTeam?.name,
      awayTeam: m.awayTeam?.name,
      homeScore: m.score?.fullTime?.home,
      awayScore: m.score?.fullTime?.away,
      homeScoreHT: m.score?.halfTime?.home,
      awayScoreHT: m.score?.halfTime?.away,
      winner: m.score?.winner,
      stage: m.stage,
      group: m.group,
    }));

    return new Response(JSON.stringify({ matches }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        // Cache for 60 seconds — avoids hammering the API
        "Cache-Control": "public, max-age=60",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

export const config = { path: "/api/scores" };
