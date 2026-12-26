const DATABASE_URL = "data/movie_database.json";

const sections = [
  {
    id: "ott-releases",
    title: "New OTT Releases",
    dataKey: "new_ott_releases"
  },
  {
    id: "tamil-dubbed",
    title: "Tamil Dubbed Movies",
    dataKey: "tamil_dubbed"
  },
  {
    id: "tamil-movies",
    title: "Tamil Movies",
    dataKey: "tamil_movies"
  }
];

// Add movie card styling
const style = document.createElement("style");
style.textContent = `
.movie-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
  gap: 16px;
  margin: 20px 0;
}
.movie-card {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: #151515;
  color: white;
  text-align: left;
  cursor: pointer;
  border-radius: 9px;
  overflow: hidden;
}
.movie-card img {
  display: block;
  width: 100%;
  aspect-ratio: 2 / 3;
  object-fit: cover;
}
.movie-card h3 {
  padding: 9px;
  margin: 0;
  font-size: 14px;
}
.movie-card:focus-visible {
  outline: 3px solid #e50914;
}
.movie-empty {
  color: #aaa;
  padding: 15px 0;
}
`;
document.head.appendChild(style);

function openMovie(movie) {
  if (!movie.id) return;

  const url = "player.html?id=" +
    encodeURIComponent(movie.id);

  window.location.href = url;
}

function createMovieCard(movie) {
  const button = document.createElement("button");
  button.className = "movie-card";
  button.type = "button";

  const poster = document.createElement("img");
  poster.alt = movie.title || movie.original_title || "Movie poster";
  poster.loading = "lazy";

  if (movie.poster_path) {
    poster.src =
      "https://image.tmdb.org/t/p/w500" +
      movie.poster_path;
  } else {
    poster.src =
      "https://placehold.co/300x450/151515/ffffff?text=No+Poster";
  }

  const title = document.createElement("h3");
  title.textContent =
    movie.title || movie.original_title || "Unknown Movie";

  button.appendChild(poster);
  button.appendChild(title);

  button.addEventListener("click", () => openMovie(movie));

  return button;
}

function displayMovies(container, movies) {
  let grid = container.querySelector(".movie-grid");

  if (!grid) {
    grid = document.createElement("div");
    grid.className = "movie-grid";
    container.appendChild(grid);
  }

  grid.replaceChildren();

  if (!Array.isArray(movies) || movies.length === 0) {
    const message = document.createElement("p");
    message.className = "movie-empty";
    message.textContent = "No movies available yet.";
    grid.appendChild(message);
    return;
  }

  movies.forEach(movie => {
    if (movie && movie.id) {
      grid.appendChild(createMovieCard(movie));
    }
  });
}

async function loadMovieDatabase() {
  try {
    const response = await fetch(DATABASE_URL);

    if (!response.ok) {
      throw new Error("Movie database could not be loaded.");
    }

    const database = await response.json();

    sections.forEach(section => {
      const container = document.getElementById(section.id);

      if (!container) {
        console.warn("Section not found:", section.id);
        return;
      }

      displayMovies(
        container,
        database[section.dataKey] || []
      );
    });

  } catch (error) {
    console.error("Movie loading error:", error);

    sections.forEach(section => {
      const container = document.getElementById(section.id);

      if (container) {
        container.textContent =
          "Unable to load movies. Please try again later.";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", loadMovieDatabase);
