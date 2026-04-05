"use client";
import React, { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import api from "../../lib/axios";
import { MovieCard } from "../../components/movie/MovieCard";

export default function TrendingPage() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const { data } = await api.get("/movies/trending");
        setMovies(data);
      } catch (error) {
        console.error("Failed to fetch trending movies:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrending();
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
        <div className="p-3 bg-primary/20 rounded-lg">
          <TrendingUp className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
          Trending Now
        </h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {movies.map((movie: any) => (
          <div key={movie._id} className="animate-fade-in">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>

      {movies.length === 0 && (
        <div className="text-center py-20 text-textMuted bg-surface rounded-2xl border border-zinc-800">
          No trending movies found yet. Start watching to update the algorithm!
        </div>
      )}
    </div>
  );
}
