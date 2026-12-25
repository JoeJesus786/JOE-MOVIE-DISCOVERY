const config = require("./config");

async function tmdbRequest(endpoint, params = {}) {
  if (!config.TMDB_API_TOKEN) {
    throw new Error("TMDB_API_TOKEN is missing.");
  }

  const url = new URL(
    `${config.TMDB_BASE_URL}${endpoint}`
  );

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${config.TMDB_API_TOKEN}`,
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(
      `TMDB API error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

module.exports = { tmdbRequest };
