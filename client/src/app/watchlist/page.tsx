"use client";
import React, { useEffect, useState } from "react";
import { Bookmark, Plus } from "lucide-react";
import Link from "next/link";
import api from "../../lib/axios";
import { MovieCard } from "../../components/movie/MovieCard";
import { Button } from "../../components/common/Button";

export default function WatchlistPage() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const { data } = await api.get("/users/watchlist");
        setMovies(data);
      } catch (error) {
        console.error("Failed to fetch watchlist:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchWatchlist();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 px-8 flex justify-center">
        <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-primary animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-surface border border-zinc-800 rounded-lg">
          <Bookmark className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
          My Watchlist
        </h1>
      </div>

      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.map((movie: any) => (
            <div key={movie._id} className="animate-fade-in relative group">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center bg-surface/50 rounded-3xl border border-zinc-800/50 backdrop-blur-sm">
          <div className="w-20 h-20 bg-zinc-800/50 rounded-full flex items-center justify-center mb-6">
            <Plus className="w-10 h-10 text-zinc-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Your watchlist is empty
          </h2>
          <p className="text-textMuted mb-8 max-w-md">
            Save shows and movies to keep track of what you want to watch.
          </p>
          <Link href="/">
            <Button size="lg" className="px-8 font-bold">
              Explore Movies
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
