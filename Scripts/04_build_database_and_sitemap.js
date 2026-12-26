const config = require("./config");
const { readJson, writeJson } = require("./utils");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Building JOE MOVIE DISCOVERY database...");

  const tamilMovies = readJson(
    path.join(config.DATA_DIR, "tamil_movies.json"),
    { results: [] }
  );

  const ottReleases = readJson(
    path.join(config.DATA_DIR, "new_ott_releases.json"),
    { results: [] }
  );

  const dubbedMovies = readJson(
    path.join(config.DATA_DIR, "tamil_dubbed_discoveries.json"),
    { results: [] }
  );

  const verifiedTamilAudio = readJson(
    path.join(config.DATA_DIR, "verified_tamil_audio.json"),
    { results: [] }
  );

  const database = {
    updated_at: new Date().toISOString(),
    tamil_movies: tamilMovies.results || [],
    new_ott_releases: ottReleases.results || [],
    tamil_dubbed: dubbedMovies.results || [],
    verified_tamil_audio: verifiedTamilAudio.results || []
  };

  writeJson(
    path.join(config.DATA_DIR, "movie_database.json"),
    database
  );

  console.log("Master database created.");

  // Generate sitemap.xml.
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
}

main().catch(error => {
  console.error("Database builder failed:", error.message);
  process.exit(1);
});
