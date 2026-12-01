
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://graphql.anilist.co";

const QUERY = `
  query ($search: String, $page: Int) {
    Page(page: $page, perPage: 12) {
      media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
        id
        title { romaji english }
        coverImage { extraLarge large }
        averageScore
        episodes
        format
        seasonYear
        description(asHtml: false)
        genres
        status
        siteUrl
      }
    }
  }
`;

function App() {
  const [anime, setAnime] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedAnime, setSelectedAnime] = useState(null);

  const [watchlist, setWatchlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("anime-watchlist")) || [];
    } catch {
      return [];
    }
  });

  const [favourites, setFavourites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("anime-favourites")) || [];
    } catch {
      return [];
    }
  });

  const [profileName, setProfileName] = useState(
    () => localStorage.getItem("anime-profile") || "Anime Lover"
  );

  const [activePage, setActivePage] = useState("discover");
  const [darkMode, setDarkMode] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnime(query = "") {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          query: QUERY,
          variables: { search: query || null, page: 1 },
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();

      if (result.errors) {
        throw new Error(result.errors[0].message);
      }

      setAnime(result.data.Page.media || []);
    } catch (err) {
      console.error(err);
      setAnime([]);
      setError("Unable to load anime. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnime();
  }, []);

  useEffect(() => {
    localStorage.setItem("anime-watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem("anime-favourites", JSON.stringify(favourites));
  }, [favourites]);

  useEffect(() => {
    localStorage.setItem("anime-profile", profileName);
  }, [profileName]);

  function toggleWatchlist(item) {
    setWatchlist((previous) =>
      previous.some((a) => a.id === item.id)
        ? previous.filter((a) => a.id !== item.id)
        : [...previous, item]
    );
  }

  function toggleFavourite(item) {
    setFavourites((previous) =>
      previous.some((a) => a.id === item.id)
        ? previous.filter((a) => a.id !== item.id)
        : [...previous, item]
    );
  }

  function handleSearch(event) {
    event.preventDefault();
    loadAnime(search.trim());
  }

  function AnimeCard({ item }) {
    const saved = watchlist.some((a) => a.id === item.id);
    const favourite = favourites.some((a) => a.id === item.id);

    return (
      <article
        className="anime-card"
        key={item.id}
        onClick={() => setSelectedAnime(item)}
        style={{ cursor: "pointer" }}
      >
        <div className="poster">
          <img
            src={item.coverImage?.extraLarge || item.coverImage?.large}
            alt={item.title.romaji}
            loading="lazy"
          />

          <span className="rating">
            ★ {item.averageScore
              ? (item.averageScore / 10).toFixed(1)
              : "N/A"}
          </span>

          <button
            className={`save-button ${saved ? "saved" : ""}`}
            onClick={(event) => {
              event.stopPropagation();
              toggleWatchlist(item);
            }}
            aria-label="Toggle watchlist"
          >
            {saved ? "♥" : "♡"}
          </button>

          <button
            className={`favourite-button ${favourite ? "favourite-active" : ""}`}
            onClick={(event) => {
              event.stopPropagation();
              toggleFavourite(item);
            }}
            aria-label="Toggle favourite"
          >
            {favourite ? "★" : "☆"}
          </button>
        </div>

        <div className="card-info">
          <h3>{item.title.english || item.title.romaji}</h3>
          <p>
            {item.format || "Anime"} · {item.episodes || "?"} Episodes
          </p>
          <span className="status">
            {saved ? "IN YOUR COLLECTION" : "VIEW DETAILS ↗"}
          </span>
        </div>
      </article>
    );
  }

  function renderAnimeGrid(items) {
    return (
      <div className="anime-grid">
        {items.length === 0 ? (
          <p className="message">Nothing here yet. Start exploring anime!</p>
        ) : (
          items.map((item) => (
            <AnimeCard key={item.id} item={item} />
          ))
        )}
      </div>
    );
  }

  return (
    <div className={`app ${darkMode ? "dark-mode" : "light-mode"}`}>
      <nav className="navbar">
        <a
          className="logo"
          href="#home"
          onClick={() => setActivePage("discover")}
        >
          ANIME<span>VERSE.</span>
        </a>

        <div className="nav-links">
          <button
            className={activePage === "discover" ? "nav-active" : ""}
            onClick={() => setActivePage("discover")}
          >
            Discover
          </button>

          <button
            className={activePage === "collection" ? "nav-active" : ""}
            onClick={() => setActivePage("collection")}
          >
            My Collection ({watchlist.length})
          </button>

          <button
            className={activePage === "favourites" ? "nav-active" : ""}
            onClick={() => setActivePage("favourites")}
          >
            ♥ Favourites ({favourites.length})
          </button>

          <button
            className={activePage === "profile" ? "nav-active" : ""}
            onClick={() => setActivePage("profile")}
          >
            Profile
          </button>

          <button
            className={activePage === "settings" ? "nav-active" : ""}
            onClick={() => setActivePage("settings")}
          >
            ⚙ Settings
          </button>
        </div>

        <span className="nav-label">YOUR ANIME WORLD ✦</span>
      </nav>

      <main>
        {activePage === "discover" && (
          <>
            <section className="hero" id="home">
              <div className="hero-content">
                <p className="eyebrow">✦ YOUR NEXT OBSESSION STARTS HERE</p>
                <h1>ENTER THE<br /><span>ANIMEVERSE.</span></h1>
                <p className="hero-description">
                  Discover new worlds. Meet unforgettable characters.
                  Find your next favourite anime.
                </p>
                <a className="hero-button" href="#discover">
                  EXPLORE ANIME ↗
                </a>
              </div>
              <div className="hero-symbol">界</div>
              <div className="hero-bottom">ANIME IS ANOTHER UNIVERSE.</div>
            </section>

            <section className="discover section" id="discover">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">FIND YOUR NEXT STORY</p>
                  <h2>Explore <span>Anime.</span></h2>
                </div>
                <span className="count">{anime.length} RESULTS</span>
              </div>

              <form className="search-box" onSubmit={handleSearch}>
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search anime... e.g. Naruto, Hunter x Hunter"
                />
                <button type="submit">SEARCH</button>
              </form>

              {loading && (
                <p className="message">Loading your anime universe...</p>
              )}
              {error && <p className="message">{error}</p>}

              {!loading && !error && anime.length === 0 && (
                <p className="message">No anime found. Try another search.</p>
              )}

              {!loading && !error && renderAnimeGrid(anime)}
            </section>
          </>
        )}

        {activePage === "collection" && (
          <section className="collection section">
            <p className="eyebrow">YOUR PERSONAL SPACE</p>
            <h2>My <span>Collection.</span></h2>
            {renderAnimeGrid(watchlist)}
          </section>
        )}

        {activePage === "favourites" && (
          <section className="section favourites-page">
            <p className="eyebrow">THE ONES YOU LOVE ✦</p>
            <h2>My <span>Favourites.</span></h2>
            {renderAnimeGrid(favourites)}
          </section>
        )}

        {activePage === "profile" && (
          <section className="section profile-page">
            <p className="eyebrow">YOUR PERSONAL UNIVERSE</p>
            <h2>My <span>Profile.</span></h2>

            <div className="profile-card">
              <div className="profile-avatar">✦</div>

              <h2>{profileName}</h2>
              <p>Welcome to your Animeverse!</p>

              <div className="profile-stats">
                <div>
                  <h3>{watchlist.length}</h3>
                  <p>Collection</p>
                </div>
                <div>
                  <h3>{favourites.length}</h3>
                  <p>Favourites</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activePage === "settings" && (
          <section className="section settings-page">
            <p className="eyebrow">MAKE IT YOURS</p>
            <h2>App <span>Settings.</span></h2>

            <div className="settings-card">
              <div className="setting-row">
                <div>
                  <h3>Profile Name</h3>
                  <p>Choose how your name appears.</p>
                </div>
                <input
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  placeholder="Enter your name"
                />
              </div>

              <div className="setting-row">
                <div>
                  <h3>Appearance</h3>
                  <p>Choose your preferred theme.</p>
                </div>
                <button onClick={() => setDarkMode(!darkMode)}>
                  {darkMode ? "Dark Mode" : "Light Mode"}
                </button>
              </div>

              <div className="setting-row">
                <div>
                  <h3>About Animeverse</h3>
                  <p>Anime information powered by AniList.</p>
                </div>
                <span>✦ ANIMEVERSE</span>
              </div>
            </div>
          </section>
        )}
      </main>

      {selectedAnime && (
        <div
          className="details-overlay"
          onClick={() => setSelectedAnime(null)}
        >
          <div
            className="details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="details-close"
              onClick={() => setSelectedAnime(null)}
              aria-label="Close details"
            >
              ✕
            </button>

            <img
              className="details-poster"
              src={
                selectedAnime.coverImage?.extraLarge ||
                selectedAnime.coverImage?.large
              }
              alt={selectedAnime.title.romaji}
            />

            <div className="details-content">
              <p className="eyebrow">ANIMEVERSE ✦ ANIME DETAILS</p>
              <h2>
                {selectedAnime.title.english ||
                  selectedAnime.title.romaji}
              </h2>

              <p className="details-meta">
                ★ {selectedAnime.averageScore
                  ? (selectedAnime.averageScore / 10).toFixed(1)
                  : "Not rated"} / 10
                {" · "}
                {selectedAnime.format || "Anime"}
                {" · "}
                {selectedAnime.episodes || "?"} Episodes
                {" · "}
                {selectedAnime.seasonYear || "Year unknown"}
              </p>

              <p className="details-description">
                {selectedAnime.description
                  ? selectedAnime.description.replace(/<[^>]*>/g, "")
                  : "No description available."}
              </p>

              <div className="details-genres">
                {selectedAnime.genres?.map((genre) => (
                  <span key={genre}>{genre}</span>
                ))}
              </div>

              <p className="details-status">
                Status: {selectedAnime.status || "Unknown"}
              </p>

              <button
                className="hero-button"
                onClick={() => toggleWatchlist(selectedAnime)}
              >
                {watchlist.some((a) => a.id === selectedAnime.id)
                  ? "REMOVE FROM COLLECTION"
                  : "ADD TO MY COLLECTION"}
              </button>

              <button
                className="hero-button"
                onClick={() => toggleFavourite(selectedAnime)}
              >
                {favourites.some((a) => a.id === selectedAnime.id)
                  ? "REMOVE FROM FAVOURITES"
                  : "ADD TO FAVOURITES"}
              </button>

              <a
                className="details-link"
                href={selectedAnime.siteUrl}
                target="_blank"
                rel="noreferrer"
              >
                MORE INFORMATION ON ANILIST ↗
              </a>
            </div>
          </div>
        </div>
      )}

      <footer>
        <a className="logo" href="#home" onClick={() => setActivePage("discover")}>
          ANIME<span>VERSE.</span>
        </a>
        <p>MADE FOR THE LOVE OF ANIME ✦</p>
        <p>Anime information provided by AniList.</p>
      </footer>
    </div>
  );
}

export default App;
