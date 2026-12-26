const DATA_URL = "data/movie_database.json";

async function loadMovies() {
  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Unable to load movie database");
    }

    const database = await response.json();

    displayMovies("tamil-movies", database.tamil_movies);
    displayMovies("ott-releases", database.new_ott_releases);
    displayMovies("tamil-dubbed", database.tamil_dubbed);

  } catch (error) {
    console.error("Movie loading error:", error);
  }
}

function displayMovies(containerId, movies = []) {
  const container = document.getElementById(containerId);

  if (!container) return;

  container.innerHTML = "";

  movies.forEach(movie => {
    const card = document.createElement("div");
    card.className = "movie-card";

    const image = document.createElement("img");
    image.src = movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : "assets/images/no-poster.png";
    image.alt = movie.title || movie.name || "Movie poster";
    image.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = movie.title || movie.name || "Untitled";

    card.appendChild(image);
    card.appendChild(title);
    container.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", loadMovies);
