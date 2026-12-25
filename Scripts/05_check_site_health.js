const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const dataDir = path.join(rootDir, "data");

async function main() {
  const requiredFiles = [
    "index.html",
    "data/tamil_movies.json",
    "data/new_ott_releases.json",
    "data/tamil_dubbed_discoveries.json",
    "data/movie_database.json"
  ];

  const checks = requiredFiles.map(file => {
    const exists = fs.existsSync(path.join(rootDir, file));

    return {
      file,
      status: exists ? "OK" : "MISSING"
    };
  });

  const report = {
    checked_at: new Date().toISOString(),
    total: checks.length,
    passed: checks.filter(item => item.status === "OK").length,
    failed: checks.filter(item => item.status === "MISSING").length,
    checks
  };

  fs.mkdirSync(dataDir, { recursive: true });

  fs.writeFileSync(
    path.join(dataDir, "website_health.json"),
    JSON.stringify(report, null, 2)
  );

  console.log("Website health check completed.");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
