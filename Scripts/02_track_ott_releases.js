const { tmdbRequest } = require("./tmdb_client");
const config = require("./config");
const { readJson, writeJson } = require("./utils");

async function main() {
  console.log("Checking OTT availability in India...");

  const historyPath = `${config.DATA_DIR}/ott_release_history.json`;
  const outputPath = `${config.DATA_DIR}/new_ott_releases.json`;

  const history = readJson(historyPath, {
    updated_at: null,
    total: 0,
    results: []
  });

  const previousIds = new Set(
    history.results.map(item => item.id)
  );

  let movies = [];

  // Fetch movies currently listed for streaming in India.
  for (let page = 1; page <= 3; page++) {
    console.log(`Fetching OTT catalogue page ${page}...`);

    const response = await tmdbRequest("/discover/movie", {
      watch_region: config.REGION,
      with_watch_monetization_types: "flatrate|free|ads",
      sort_by: "popularity.desc",
      include_adult: "false",
      page
    });

    movies.push(...response.results);
  }

  // Remove duplicate movie IDs.
  movies = [
    ...new Map(movies.map(movie => [movie.id, movie])).values()
  ];

  const currentResults = [];
  const newlyDetected = [];
  const detectedAt = new Date().toISOString();

  for (const movie of movies) {
    console.log(`Checking: ${movie.title}`);

    const providerResponse = await tmdbRequest(
      `/movie/${movie.id}/watch/providers`
    );

    const india = providerResponse.results?.IN;

    if (!india) {
      continue;
    }

    const providers = [
      ...(india.flatrate || []),
      ...(india.free || []),
      ...(india.ads || [])
    ];

    if (providers.length === 0) {
      continue;
    }

    const providerNames = [
      ...new Set(providers.map(provider => provider.provider_name))
    ];

    const record = {
      id: movie.id,
      title: movie.title,
      original_title: movie.original_title,
      overview: movie.overview,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      original_language: movie.original_language,
      providers: providerNames,
      first_detected_at: previousIds.has(movie.id)
        ? history.results.find(item => item.id === movie.id).first_detected_at
        : detectedAt,
      tmdb_url: `https://www.themoviedb.org/movie/${movie.id}`
    };

    currentResults.push(record);

    if (!previousIds.has(movie.id)) {
      newlyDetected.push(record);
    }
  }

  writeJson(outputPath, {
    updated_at: detectedAt,
    total: newlyDetected.length,
    note: "Newly detected streaming availability, not confirmed OTT premiere dates.",
    results: newlyDetected
  });

  writeJson(historyPath, {
    updated_at: detectedAt,
    total: currentResults.length,
    results: currentResults
  });

  console.log(`Newly detected movies: ${newlyDetected.length}`);
  console.log(`Movies in current OTT catalogue: ${currentResults.length}`);
}

main().catch(error => {
  console.error("OTT tracker failed:", error.message);
  process.exit(1);
});
