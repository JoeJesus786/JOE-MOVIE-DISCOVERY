const path = require("path");

module.exports = {
  TMDB_BASE_URL: "https://api.themoviedb.org/3",
  TMDB_API_TOKEN: process.env.TMDB_API_TOKEN || "",
  LANGUAGE: "ta-IN",
  REGION: "IN",
  DATA_DIR: path.join(__dirname, "../data")
};
