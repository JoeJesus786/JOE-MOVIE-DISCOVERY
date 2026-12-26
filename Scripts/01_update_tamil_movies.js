const { tmdbRequest } = require("./tmdb_client");
const config = require("./config");
const { writeJson } = require("./utils");

async function main() {
  console.log("Fetching Tamil movies from TMDB...");

  let allMovies = [];

  // Fetch the first 5 pages of Tamil movies.
  for (let page = 1; page <= 5; page++) {
    console.log(`Fetching page ${page}...`);

    const response = await tmdbRequest("/discover/movie", {
      with_original_language: "ta",
      region: config.REGION,
      sort_by: "popularity.desc",
      include_adult: "false",
      page
    });

    allMovies.push(...response.results);
  }

  // Remove duplicate movie IDs.
  const uniqueMovies = [
    ...new Map(allMovies.map(movie => [movie.id, movie])).values()
  ];

  const database = {
    updated_at: new Date().toISOString(),
    language: "ta",
    total: uniqueMovies.length,
    results: uniqueMovies
  };

  writeJson(
    `${config.DATA_DIR}/tamil_movies.json`,
    database
  );

  console.log(`Successfully saved ${uniqueMovies.length} Tamil movies.`);
}

main().catch(error => {
  console.error("Tamil Movie Generator failed:", error.message);
  process.exit(1);
});
