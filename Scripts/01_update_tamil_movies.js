const fs = require("fs");
const path = require("path");

const outputDir = path.join(__dirname, "../data");
const outputFile = path.join(outputDir, "tamil_movies.json");

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });

  const movies = {
    updated_at: new Date().toISOString(),
    language: "ta",
    total: 0,
    results: []
  };

  fs.writeFileSync(outputFile, JSON.stringify(movies, null, 2));
  console.log("Tamil movie database initialized.");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
