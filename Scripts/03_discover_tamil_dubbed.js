const fs = require("fs");
const path = require("path");

const outputDir = path.join(__dirname, "../data");

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });

  const discoveries = {
    updated_at: new Date().toISOString(),
    total: 0,
    results: []
  };

  fs.writeFileSync(
    path.join(outputDir, "tamil_dubbed_discoveries.json"),
    JSON.stringify(discoveries, null, 2)
  );

  console.log("Tamil dubbed discovery database initialized.");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
