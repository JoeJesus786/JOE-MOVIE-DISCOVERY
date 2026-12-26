const { tmdbRequest } = require("./tmdb_client");
const config = require("./config");
const { writeJson } = require("./utils");

async function main() {
  console.log("Discovering Tamil-dubbed movie candidates...");

  let movies = [];

  // Search for popular movies originally made in other languages.
  for (let page = 1; page <= 5; page++) {
    console.log(`Fetching candidate page ${page}...`);

    const response = await tmdbRequest("/discover/movie", {
      with_original_language: "en|hi|te|ml|kn|ko|ja|es|fr",
      sort_by: "popularity.desc",
      include_adult: "false",
      page
    });

    movies.push(...response.results);
  }

  // Remove duplicate movie IDs.
  const uniqueMovies = [
    ...new Map(movies.map(movie => [movie.id, movie])).values()
  ];

  const results = uniqueMovies.map(movie => ({
    id: movie.id,
    title: movie.title,
    original_title: movie.original_title,
    original_language: movie.original_language,
    overview: movie.overview,
    poster_path: movie.poster_path,
    release_date: movie.release_date,
    tmdb_url: `https://www.themoviedb.org/movie/${movie.id}`,
    tamil_audio_status: "Unverified - needs manual confirmation"
  }));

  const database = {
    updated_at: new Date().toISOString(),
    total: results.length,
    note: "Discovery candidates only. Tamil audio has not been confirmed.",
    results
  };

  writeJson(
    `${config.DATA_DIR}/tamil_dubbed_discoveries.json`,
    database
  );

  console.log(`Discovered ${results.length} candidates.`);
}

main().catch(error => {
  console.error("Tamil dubbed discovery failed:", error.message);
  process.exit(1);
});
