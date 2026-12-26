const config = require("./config");
const { readJson, writeJson } = require("./utils");
const fs = require("fs");
const path = require("path");

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const MAX_CAST = 15;
const DELAY_MS = 250;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getMovieCredits(movieId) {
  const token = process.env.TMDB_API_TOKEN;

  if (!token) {
    throw new Error("TMDB_API_TOKEN is missing.");
  }

  const url = `${TMDB_BASE_URL}/movie/${movieId}/credits`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json"
    }
  });

  if (!response.ok) {
    console.log(`Credits unavailable for movie ${movieId}: ${response.status}`);
    return null;
  }

  return response.json();
}

function addCreditFields(movie, credits) {
  if (!credits) {
    return movie;
  }

  const cast = (credits.cast || [])
    .slice(0, MAX_CAST)
    .map(person => ({
      id: person.id,
      name: person.name,
      character: person.character || ""
    }));

  const directors = (credits.crew || [])
    .filter(person => person.job === "Director")
    .map(person => person.name);

  return {
    ...movie,
    cast,
    actors: cast.map(person => person.name),
    director: directors[0] || "",
    directors
  };
}

async function enrichMovies(movies, cache) {
  const enriched = [];

  for (const movie of movies) {
    const movieId = movie.id || movie.tmdb_id || movie.tmdbId;

    if (!movieId) {
      enriched.push(movie);
      continue;
    }

    if (!cache.has(movieId)) {
      const credits = await getMovieCredits(movieId);
      cache.set(movieId, credits);
      await sleep(DELAY_MS);
    }

    enriched.push(
      addCreditFields(movie, cache.get(movieId))
    );
  }

  return enriched;
}

function readCollection(filename) {
  const filePath = path.join(config.DATA_DIR, filename);
  const data = readJson(filePath, { results: [] });

  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data.results) ? data.results : [];
}

async function main() {
  console.log("Building JOE MOVIE DISCOVERY database...");

  const tamilMovies = readCollection("tamil_movies.json");
  const ottReleases = readCollection("new_ott_releases.json");
  const dubbedMovies = readCollection("tamil_dubbed_discoveries.json");
  const verifiedTamilAudio = readCollection("verified_tamil_audio.json");

  const cache = new Map();

  console.log("Fetching TMDB actor and director credits...");

  const database = {
    updated_at: new Date().toISOString(),

    tamil_movies: await enrichMovies(tamilMovies, cache),

    new_ott_releases: await enrichMovies(ottReleases, cache),

    tamil_dubbed: await enrichMovies(dubbedMovies, cache),

    verified_tamil_audio: await enrichMovies(verifiedTamilAudio, cache)
  };

  const outputPath = path.join(
    config.DATA_DIR,
    "movie_database.json"
  );

  writeJson(outputPath, database);

  console.log("Master database created.");

  const websiteUrl =
    "https://joejesus786.github.io/JOE-MOVIE-DISCOVERY/";

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${websiteUrl}</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;

  const sitemapPath = path.join(__dirname, "../sitemap.xml");

  fs.writeFileSync(sitemapPath, sitemap, "utf8");

  console.log("Sitemap generated.");

  console.log("Tamil movies:", database.tamil_movies.length);
  console.log("Newly detected OTT:", database.new_ott_releases.length);
  console.log("Tamil dubbed candidates:", database.tamil_dubbed.length);
  console.log("Verified Tamil audio:", database.verified_tamil_audio.length);
  console.log("Unique movies processed:", cache.size);

  console.log("Actor and director enrichment completed.");
}

main().catch(error => {
  console.error("Database builder failed:", error.message);
  process.exit(1);
});
