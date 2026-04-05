import React, { useEffect, useState } from "react";
import api from "../../lib/axios";
import Link from "next/link";

interface Movie {
  _id: string;
  title: string;
  posterPath?: string;
}

interface Props {
  query: string;
  show: boolean;
  onResultClick?: () => void;
}

export const SearchResultsDropdown: React.FC<Props> = ({
  query,
  show,
  onResultClick,
}) => {
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query || !show) {
      setResults([]);
      setError("");
      return;
    }
    setLoading(true);
    setError("");
    api
      .get("/movies", { params: { search: query, limit: 6 } })
      .then((res) => {
        setResults(res.data.movies || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch results");
        setLoading(false);
      });
  }, [query, show]);

  if (!show || !query) return null;

  return (
    <div className="absolute left-0 mt-2 w-72 md:w-96 bg-surface border border-zinc-700 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto">
      {loading && (
        <div className="p-4 text-textMuted text-sm">Searching...</div>
      )}
      {error && <div className="p-4 text-red-500 text-sm">{error}</div>}
      {!loading && !error && results.length === 0 && (
        <div className="p-4 text-textMuted text-sm">No results found.</div>
      )}
      {!loading &&
        !error &&
        results.map((movie) => (
          <Link
            key={movie._id}
            href={`/movie/${movie._id}`}
            className="flex items-center gap-3 px-4 py-2 hover:bg-zinc-800 transition-colors"
            onClick={onResultClick}
          >
            {movie.posterPath && (
              <img
                src={movie.posterPath}
                alt={movie.title}
                className="w-10 h-14 object-cover rounded-md border border-zinc-800"
              />
            )}
            <span className="font-medium text-textMain truncate">
              {movie.title}
            </span>
          </Link>
        ))}
    </div>
  );
};
