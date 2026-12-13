"use client";

import { FilmPoster } from "@/app/film-poster";
import { formatImdbRating } from "@/app/lib/imdb-rating";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import type { HistoryMovie, Movie } from "@/app/watchlist-types";

const GENRES = [
  [28, "Action"], [12, "Adventure"], [16, "Animation"], [35, "Comedy"], [80, "Crime"],
  [99, "Documentary"], [18, "Drama"], [10751, "Family"], [14, "Fantasy"], [36, "History"],
  [27, "Horror"], [10402, "Music"], [9648, "Mystery"], [10749, "Romance"], [878, "Science fiction"],
  [53, "Thriller"], [10752, "War"], [37, "Western"],
] as const;

type SearchFilters = {
  genre: string;
  director: string;
  decade: string;
  minRating: string;
  sort: string;
};

const EMPTY_FILTERS: SearchFilters = {
  genre: "",
  director: "",
  decade: "",
  minRating: "",
  sort: "popularity.desc",
};

type WatchlistSearchProps = {
  disabled: boolean;
  watchlist: Movie[];
  history: HistoryMovie[];
  inputRef: RefObject<HTMLInputElement | null>;
  onAdd: (movie: Movie) => Promise<boolean>;
};

export function WatchlistSearch({ watchlist, history, disabled, inputRef, onAdd }: WatchlistSearchProps) {
  const params = useSearchParams();
  const initialParams = useRef(params.toString());
  const [visibleCount, setVisibleCount] = useState(12);
  const [query, setQuery] = useState(params.get("query") ?? "");
  const [filters, setFilters] = useState<SearchFilters>(() => ({ genre: params.get("genre") ?? "", director: params.get("director") ?? "", decade: params.get("decade") ?? "", minRating: params.get("minRating") ?? "", sort: params.get("sort") === "vote_average.desc" ? "imdb_rating.desc" : params.get("sort") ?? EMPTY_FILTERS.sort }));
  const [draftFilters, setDraftFilters] = useState(filters);
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchAttempted, setSearchAttempted] = useState(Boolean(params.get("query") || params.get("genre") || params.get("director") || params.get("decade") || params.get("minRating") || params.get("sort")));
  const [searchError, setSearchError] = useState(false);
  const searchRequest = useRef<AbortController | null>(null);
  const filterDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const request = new AbortController();
    searchRequest.current = request;
    const initial = new URLSearchParams(initialParams.current);
    if (initial.get("sort") === "vote_average.desc") initial.set("sort", "imdb_rating.desc");
    fetch(`/api/movies?${initial}`, { signal: request.signal }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Film discovery is unavailable.");
      setResults(data.movies ?? []);
      setMessage(data.message ?? "");
    }).catch((error) => {
      if (error.name !== "AbortError") { setSearchError(true); setSearchAttempted(true); setMessage(error.message); }
    }).finally(() => { if (!request.signal.aborted) setLoading(false); });
    return () => searchRequest.current?.abort();
  }, []);

  async function searchMovies(activeFilters = filters, searchQuery = query) {
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery.length === 1) {
      searchRequest.current?.abort();
      searchRequest.current = null;
      setLoading(false);
      resetResults();
      setMessage("Type at least two characters.");
      return;
    }

    searchRequest.current?.abort();
    const request = new AbortController();
    searchRequest.current = request;
    setSearchAttempted(Boolean(trimmedQuery || Object.entries(activeFilters).some(([key, value]) => value !== EMPTY_FILTERS[key as keyof SearchFilters])));
    setSearchError(false);
    setLoading(true);
    setMessage("");

    try {
      const searchParams = new URLSearchParams({ query: trimmedQuery, ...activeFilters });
      const locationParams = new URLSearchParams();
      if (trimmedQuery) locationParams.set("query", trimmedQuery);
      Object.entries(activeFilters).forEach(([key, value]) => { if (value && value !== EMPTY_FILTERS[key as keyof SearchFilters]) locationParams.set(key, value); });
      window.history.replaceState(null, "", locationParams.size ? `/?${locationParams}` : "/");
      const response = await fetch(`/api/movies?${searchParams}`, { signal: request.signal });
      const data = (await response.json()) as { movies?: Movie[]; error?: string; message?: string };
      if (!response.ok) throw new Error(data.error ?? "Film search is unavailable.");
      setResults(data.movies ?? []);
      setVisibleCount(12);
      setMessage(data.movies?.length ? (data.message ?? "") : (data.message || "No films found."));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setResults([]);
      setSearchError(true);
      setMessage(error instanceof Error ? error.message : "Film search is unavailable.");
    } finally {
      if (searchRequest.current === request) {
        searchRequest.current = null;
        setLoading(false);
      }
    }
  }

  function resetResults() {
    setResults([]);
    setMessage("");
    setSearchAttempted(false);
    setSearchError(false);
  }

  function clearSearch() {
    searchRequest.current?.abort();
    searchRequest.current = null;
    setQuery("");
    void searchMovies(filters, "");
    inputRef.current?.focus();
  }

  function updateFilter(name: keyof SearchFilters, value: string) {
    setDraftFilters((current) => ({ ...current, [name]: value }));
  }

  const activeFilterCount = [
    filters.genre,
    filters.director.trim(),
    filters.decade,
    filters.minRating,
    filters.sort !== EMPTY_FILTERS.sort,
  ].filter(Boolean).length;

  const activeFilterChips = [
    filters.genre ? { name: "genre" as const, label: GENRES.find(([id]) => String(id) === filters.genre)?.[1] ?? "Genre" } : null,
    filters.director.trim() ? { name: "director" as const, label: `Director: ${filters.director.trim()}` } : null,
    filters.decade ? { name: "decade" as const, label: `${filters.decade}s` } : null,
    filters.minRating ? { name: "minRating" as const, label: `${filters.minRating}+ IMDb` } : null,
    filters.sort !== EMPTY_FILTERS.sort ? { name: "sort" as const, label: sortLabel(filters.sort) } : null,
  ].filter((item): item is { name: keyof SearchFilters; label: string } => Boolean(item));

  function removeFilter(name: keyof SearchFilters) {
    const nextFilters = { ...filters, [name]: name === "sort" ? EMPTY_FILTERS.sort : "" };
    setFilters(nextFilters);
    void searchMovies(nextFilters);
  }

  return (
    <section className="search-panel" aria-labelledby="add-film-heading" aria-busy={loading}>
      <div className="discovery-heading"><h1 id="add-film-heading">Find your next film.</h1></div>
      <label className="sr-only" htmlFor="film-search">Search by title</label>
      <form className="search-row" onSubmit={(event) => { event.preventDefault(); void searchMovies(); }}>
        <div className="search-input-wrap">
          <input
            ref={inputRef}
            id="film-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by film title"
            autoComplete="off"
            enterKeyHint="search"
          />
          {query ? <button className="clear-search" type="button" onClick={clearSearch} aria-label="Clear search">×</button> : null}
        </div>
        <button type="submit" disabled={loading}>{loading ? "Searching…" : "Search"}</button>
        <button type="button" className="filter-trigger" aria-haspopup="dialog" onClick={() => {
          setDraftFilters(filters);
          filterDialog.current?.showModal();
        }}>
          <FilterIcon /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
        </button>
      </form>

      <dialog className="filter-dialog" ref={filterDialog} aria-labelledby="filter-dialog-title">
        <button className="dialog-close" type="button" onClick={() => filterDialog.current?.close()} aria-label="Close filters">×</button>
        <div className="filter-dialog-content">
          <header className="details-heading">
            <p>Discovery</p>
            <h2 id="filter-dialog-title">Filter films</h2>
          </header>
          <form onSubmit={event => {
            event.preventDefault();
            setFilters(draftFilters);
            filterDialog.current?.close();
            void searchMovies(draftFilters);
          }}>
            <FilterFields filters={draftFilters} updateFilter={updateFilter} />
            <p className="filter-scope">IMDb filters and sorting apply to the films loaded for this search.</p>
            <div className="advanced-actions">
              <button type="submit" className="filter-search-button" disabled={loading}>Apply filters</button>
              <button type="button" className="reset-filters" onClick={() => setDraftFilters(EMPTY_FILTERS)}>Reset</button>
            </div>
          </form>
        </div>
      </dialog>

      {activeFilterChips.length ? (
        <div className="active-filter-chips" aria-label="Active filters">
          {activeFilterChips.map((filter) => (
            <button type="button" key={filter.name} onClick={() => removeFilter(filter.name)} aria-label={`Remove ${filter.label} filter`}>
              {filter.label}<span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      ) : null}

      {message && !loading && !searchError && (results.length > 0 || !searchAttempted) ? <p className="status" role="status">{message}</p> : null}
      {loading || results.length || searchAttempted ? (
        <div className="results-block">
          <div className="results-heading"><h2>{searchAttempted ? "Search results" : "Popular films"}</h2>{results.length ? <span aria-live="polite">{Math.min(visibleCount, results.length)} of {results.length} found</span> : null}</div>
          {loading ? <SearchSkeleton /> : results.length ? (
            <ul className="search-results" aria-label="Film results">
              {results.slice(0, visibleCount).map((movie, index) => {
                const added = watchlist.some((item) => item.id === movie.id);
                const watched = history.some((item) => item.id === movie.id);
                return (
                  <li className="group discovery-card" key={movie.id}>
                    <Link className="result-details-trigger" href={`/films/${movie.id}?from=${encodeURIComponent("/?" + params.toString())}`} aria-label={`View details for ${movie.title}`} prefetch={false}>
                      <FilmPoster movie={movie} eager={index < 6} />
                      <span className="result-info">
                        <strong title={movie.title}>{movie.title}</strong>
                        <span>{movie.year || "Year unknown"} · IMDb {formatImdbRating(movie)}</span>
                      </span>
                    </Link>
                    <DiscoveryAddAction movie={movie} disabled={disabled} added={added} watched={watched} onAdd={onAdd} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={`search-empty${searchError ? " search-empty-error" : ""}`} role={searchError ? "alert" : "status"}>
              <span className="empty-state-icon" aria-hidden="true">{searchError ? "!" : "⌕"}</span>
              <strong>{searchError ? "Search unavailable" : "No films found"}</strong>
              <span>{message && message !== "No films found." ? message : "Try a different title or loosen your filters."}</span>
              {searchError ? <button type="button" onClick={() => void searchMovies()}>Try again</button> : null}
            </div>
          )}
        </div>
      ) : null}
      {!loading && results.length > visibleCount ? <button className="show-more-results" type="button" onClick={() => setVisibleCount((count) => count + 12)}>Show more films</button> : null}
    </section>
  );
}

function FilterFields({ filters, updateFilter }: { filters: SearchFilters; updateFilter: (name: keyof SearchFilters, value: string) => void }) {
  return (
    <div className="advanced-fields">
      <label>
        <span>Genre</span>
        <select value={filters.genre} onChange={(event) => updateFilter("genre", event.target.value)}>
          <option value="">Any genre</option>
          {GENRES.map(([id, name]) => <option value={id} key={id}>{name}</option>)}
        </select>
      </label>
      <label>
        <span>Director</span>
        <input type="text" value={filters.director} onChange={(event) => updateFilter("director", event.target.value)} placeholder="For example: Sofia Coppola" />
      </label>
      <label>
        <span>Decade</span>
        <select value={filters.decade} onChange={(event) => updateFilter("decade", event.target.value)}>
          <option value="">Any decade</option>
          {[2020, 2010, 2000, 1990, 1980, 1970, 1960, 1950, 1940, 1930, 1920].map((decade) => <option value={decade} key={decade}>{decade}s</option>)}
        </select>
      </label>
      <label>
        <span>Minimum IMDb rating</span>
        <select value={filters.minRating} onChange={(event) => updateFilter("minRating", event.target.value)}>
          <option value="">Any rating</option>
          <option value="6">6+ on IMDb</option>
          <option value="7">7+ on IMDb</option>
          <option value="8">8+ on IMDb</option>
        </select>
      </label>
      <label>
        <span>Sort by</span>
        <select value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value)}>
          <option value="popularity.desc">Most popular</option>
          <option value="imdb_rating.desc">Highest rated</option>
          <option value="primary_release_date.desc">Newest first</option>
          <option value="primary_release_date.asc">Oldest first</option>
        </select>
      </label>
    </div>
  );
}

function sortLabel(sort: string) {
  if (sort === "imdb_rating.desc") return "Highest rated";
  if (sort === "primary_release_date.desc") return "Newest first";
  if (sort === "primary_release_date.asc") return "Oldest first";
  return "Most popular";
}

function FilterIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>;
}


function SearchSkeleton() {
  return (
    <ul className="search-results film-grid-skeleton" aria-label="Loading film results">
      {Array.from({ length: 6 }, (_, index) => <li className="skeleton-card" key={index}><span className="skeleton-poster" /><span className="skeleton-lines"><i /><i /></span></li>)}
    </ul>
  );
}

function DiscoveryAddAction({ movie, disabled, added, watched, onAdd }: { movie: Movie; disabled: boolean; added: boolean; watched: boolean; onAdd: (movie: Movie) => Promise<boolean> }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  async function add() {
    if (busy.current || added || watched || disabled) return;
    busy.current = true;
    setPending(true);
    setFailed(false);
    try { setFailed(!await onAdd(movie)); } catch { setFailed(true); }
    finally { busy.current = false; setPending(false); }
  }
  const label = pending ? "Adding" : watched ? "Watched" : added ? "In Watchlist" : failed ? "Retry adding" : "+ Watchlist";
  return <><div className="result-actions" data-visible={pending || failed || added || watched || undefined}>
    <button type="button" onClick={() => void add()} disabled={disabled || pending || added || watched} aria-label={`${label}: ${movie.title}`}>
      {pending ? "Adding…" : watched ? "Watched" : added ? "In Watchlist" : failed ? "Retry adding" : "+ Watchlist"}
    </button>
  </div>
    {failed ? <span className="card-error" role="alert">Could not add. Try again.</span> : null}
  </>;
}


