const fs = require("fs");
const path = require("path");
const config = require("./config");
const { writeJson } = require("./utils");

async function main() {
  console.log("Checking JOE MOVIE DISCOVERY website health...");

  const rootDir = path.join(__dirname, "..");

  const requiredFiles = [
    "index.html",
    "assets/css/style.css",
    "assets/js/app.js",
    "data/tamil_movies.json",
    "data/new_ott_releases.json",
    "data/ott_release_history.json",
    "data/tamil_dubbed_discoveries.json",
    "data/verified_tamil_audio.json",
    "data/movie_database.json",
    "sitemap.xml",
    "robots.txt"
  ];

  const checks = [];

  for (const file of requiredFiles) {
    const fullPath = path.join(rootDir, file);

    let passed = fs.existsSync(fullPath);
    let message = passed ? "File exists" : "File missing";

    // Validate JSON files.
    if (passed && file.endsWith(".json")) {
      try {
        JSON.parse(fs.readFileSync(fullPath, "utf8"));
        message = "Valid JSON";
      } catch (error) {
        passed = false;
        message = "Invalid JSON";
      }
    }

    checks.push({
      file,
      passed,
      message
    });

    console.log(`${passed ? "PASS" : "FAIL"}: ${file}`);
  }

  const passedCount = checks.filter(check => check.passed).length;
  const failedCount = checks.length - passedCount;

  const report = {
    checked_at: new Date().toISOString(),
    total: checks.length,
    passed: passedCount,
    failed: failedCount,
    status: failedCount === 0 ? "HEALTHY" : "NEEDS ATTENTION",
    checks
  };

  writeJson(
    path.join(config.DATA_DIR, "website_health.json"),
    report
  );

  console.log("Health report saved.");

  console.log(`Passed: ${passedCount}`);
  console.log(`Failed: ${failedCount}`);

  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

main().catch(error => {
  console.error("Website health check failed:", error.message);
  process.exit(1);
});
