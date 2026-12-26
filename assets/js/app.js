const DATABASE_URL = "data/movie_database.json";

const sections = [
  {
    id: "ott-releases",
    key: "new_ott_releases",
    countId: "ottCount"
  },
  {
    id: "tamil-dubbed",
    key: "tamil_dubbed",
    countId: "dubbedCount"
  },
  {
    id: "tamil-movies",
    key: "tamil_movies",
    countId: "tamilCount"
  }
];

const PLACEHOLDER =
  "https://placehold.co/500x750/151515/ffffff?text=Poster+Not+Available";

let allMovies = [];

function getMovieYear(movie) {
  const date = movie.release_date || "";
  return date.length >= 4 ? date.substring(0, 4) : "Year unavailable";
}

function createMovieCard(movie) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "movie-card";

  const titleText =
    movie.title || movie.original_title || "Unknown Movie";

  const poster = document.createElement("img");
  poster.alt = titleText + " poster";
  poster.loading = "lazy";
  poster.decoding = "async";

  poster.src = movie.poster_path
    ? "https://image.tmdb.org/t/p/w500" + movie.poster_path
    : PLACEHOLDER;

  poster.onerror = function () {
    this.onerror = null;
    this.src = PLACEHOLDER;
  };

  const info = document.createElement("div");
  info.className = "movie-info";

  const title = document.createElement("div");
  title.className = "movie-title";
  title.textContent = titleText;

  const year = document.createElement("div");
  year.className = "movie-year";
  year.textContent = getMovieYear(movie);

  info.append(title, year);
  card.append(poster, info);

  card.addEventListener("click", function () {
    if (!movie.id) return;

    window.location.href =
      "player.html?id=" + encodeURIComponent(movie.id);
  });

  if (!movie.id) {
    card.classList.add("disabled");
    card.disabled = true;
  }

  return card;
}

function displayMovies(section, movies) {
  const container = document.getElementById(section.id);

  if (!container) return;

  const grid = container.querySelector(".movie-grid");
  const count = document.getElementById(section.countId);

  grid.replaceChildren();

  if (count) {
    count.textContent = movies.length + " movies";
  }

  if (!movies.length) {
    const message = document.createElement("div");
    message.className = "movie-empty";
    message.textContent = "No movies available yet.";
    grid.appendChild(message);
    return;
  }

  const fragment = document.createDocumentFragment();

  movies.forEach(movie => {
    fragment.appendChild(createMovieCard(movie));
  });

  grid.appendChild(fragment);
}

async function loadMovieDatabase() {
  try {
    const response = await fetch(DATABASE_URL);

    if (!response.ok) {
      throw new Error("Movie database could not be loaded.");
    }

    const database = await response.json();

    sections.forEach(section => {
      const movies = Array.isArray(database[section.key])
        ? database[section.key]
        : [];

      displayMovies(section, movies);

      allMovies.push(
        ...movies.map(movie => ({
          ...movie,
          sectionId: section.id
        }))
      );
    });

  } catch (error) {
    console.error("Movie database error:", error);

    sections.forEach(section => {
      const container = document.getElementById(section.id);
      if (!container) return;

      const grid = container.querySelector(".movie-grid");
      grid.innerHTML =
        '<div class="error-message">Unable to load movies. Please try again later.</div>';
    });
  }
}

// Search across all three sections
document.getElementById("movieSearch")
  .addEventListener("input", function () {

    const query = this.value.toLowerCase().trim();

    sections.forEach(section => {
      const movies = allMovies.filter(movie => {
        const title =
          movie.title || movie.original_title || "";

        return movie.sectionId === section.id &&
          title.toLowerCase().includes(query);
      });

      displayMovies(section, movies);
    });
  });

loadMovieDatabase();
