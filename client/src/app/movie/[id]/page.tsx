"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Play, Plus, Check, Calendar, Clock, Star } from "lucide-react";
import api from "../../../lib/axios";
import { useAuthStore } from "../../../store/useAuthStore";
import { Button } from "../../../components/common/Button";
import { VideoPlayer } from "../../../components/movie/VideoPlayer";
import { ReviewSection } from "../../../components/movie/ReviewSection";

export default function MovieDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();

  const [movie, setMovie] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        const { data } = await api.get(`/movies/${id}`);
        setMovie(data);
        // Note: In a full app, we'd also check if it's in the watchlist here
      } catch (err) {
        console.error("Failed to fetch movie details");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchMovieData();
  }, [id]);

  const handleWatchlistToggle = async () => {
    if (!isAuthenticated) return alert("Please log in to use your watchlist.");
    try {
      const { data } = await api.post(`/users/watchlist/${id}`);
      setInWatchlist(data.added);
    } catch (err) {
      console.error("Failed to toggle watchlist");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 px-8 flex flex-col gap-6 animate-pulse">
        <div className="w-full h-[60vh] bg-surface rounded-xl"></div>
        <div className="h-8 bg-surface w-1/3 rounded"></div>
        <div className="h-4 bg-surface w-1/2 rounded"></div>
      </div>
    );
  }

  if (!movie) return <div className="text-center pt-32">Movie not found</div>;

  return (
    <div className="w-full min-h-screen pb-20 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Content Area */}
        {isPlaying ? (
          <div className="w-full mt-6 mb-10 animate-fade-in">
            <VideoPlayer movieId={movie._id} streamUrl={movie.streamUrl || movie.videoUrl} />
          </div>
        ) : (
          <div className="relative w-full h-[50vh] md:h-[65vh] rounded-2xl overflow-hidden mt-6 mb-10 shadow-2xl group border border-zinc-800">
            <img
              src={movie.backdropPath || movie.posterPath}
              alt={movie.title}
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

            {/* Play Overlay Button */}
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={() => setIsPlaying(true)}
                className="w-20 h-20 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center transition-transform hover:scale-110 shadow-[0_0_30px_rgba(225,29,72,0.6)] backdrop-blur-sm"
              >
                <Play
                  className="w-10 h-10 text-white ml-2"
                  fill="currentColor"
                />
              </button>
            </div>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Left Column (Info) */}
          <div className="md:col-span-2 space-y-6">
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-textMuted">
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />{" "}
                {movie.metrics?.averageRating?.toFixed(1) || "0.0"}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />{" "}
                {new Date(movie.releaseDate).getFullYear()}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> 2h 15m
              </span>
              <span className="px-2.5 py-1 rounded bg-surface border border-zinc-700 text-white text-xs">
                HD
              </span>
            </div>

            <p className="text-lg text-gray-300 leading-relaxed font-light">
              {movie.overview}
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 pt-4">
              {!isPlaying && (
                <Button
                  size="lg"
                  onClick={() => setIsPlaying(true)}
                  className="gap-2 font-bold px-8"
                >
                  <Play className="w-5 h-5 fill-current" /> Play Movie
                </Button>
              )}

              <Button
                size="lg"
                variant="secondary"
                onClick={handleWatchlistToggle}
                className={`gap-2 ${inWatchlist ? "text-primary border-primary/50" : ""}`}
              >
                {inWatchlist ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Plus className="w-5 h-5" />
                )}
                {inWatchlist ? "Added" : "Watchlist"}
              </Button>
            </div>
          </div>

          {/* Right Column (Metadata) */}
          <div className="space-y-6 p-6 rounded-xl glass">
            <div>
              <span className="block text-sm text-textMuted mb-1">Genres</span>
              <div className="flex flex-wrap gap-2">
                {movie.genres?.map((genre: string) => (
                  <span
                    key={genre}
                    className="px-3 py-1 bg-surface border border-zinc-800 rounded-full text-sm text-gray-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm text-textMuted mb-1">
                Metrics (For ML Model)
              </span>
              <div className="space-y-2 mt-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Total Views:</span>
                  <span className="font-bold text-white">
                    {movie.metrics?.views?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Total Reviews:</span>
                  <span className="font-bold text-white">
                    {movie.metrics?.reviewCount?.toLocaleString() || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Review & Sentiment Section */}
        <ReviewSection movieId={movie._id} />
      </div>
    </div>
  );
}
