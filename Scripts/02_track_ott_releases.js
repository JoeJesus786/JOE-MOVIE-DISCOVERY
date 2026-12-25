const fs = require("fs");
const path = require("path");

const outputDir = path.join(__dirname, "../data");

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });

  const releases = {
    updated_at: new Date().toISOString(),
    total: 0,
    results: []
  };

  fs.writeFileSync(
    path.join(outputDir, "new_ott_releases.json"),
    JSON.stringify(releases, null, 2)
  );

  console.log("OTT release tracker initialized.");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
