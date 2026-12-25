const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const dataDir = path.join(rootDir, "data");

function readJson(filename) {
  const file = path.join(dataDir, filename);

  if (!fs.existsSync(file)) {
    return { total: 0, results: [] };
  }

  return JSON.parse(fs.readFileSync(file, "utf8"));
}

async function main() {
  fs.mkdirSync(dataDir, { recursive: true });

  const database = {
    updated_at: new Date().toISOString(),
    tamil_movies: readJson("tamil_movies.json").results,
    new_ott_releases: readJson("new_ott_releases.json").results,
    tamil_dubbed: readJson("tamil_dubbed_discoveries.json").results
  };

  fs.writeFileSync(
    path.join(dataDir, "movie_database.json"),
    JSON.stringify(database, null, 2)
  );

  console.log("Movie database built successfully.");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
