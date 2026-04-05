"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Info } from "lucide-react";
import api from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import { Button } from "../components/common/Button";
import { MovieRow } from "../components/movie/MovieRow";
import Link from "next/link";

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();

  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [heroMovie, setHeroMovie] = useState<any>(null);

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        // Fetch public data
        const [trendingRes, moviesRes] = await Promise.all([
          api.get("/movies/trending"),
          api.get("/movies?limit=15"),
        ]);

        setTrending(trendingRes.data);
        setAllMovies(moviesRes.data.movies);

        // Set a random trending movie as the Hero
        if (trendingRes.data.length > 0) {
          const randomHero =
            trendingRes.data[
              Math.floor(Math.random() * Math.min(5, trendingRes.data.length))
            ];
          setHeroMovie(randomHero);
        }

        // If logged in, fetch AI Recommendations
        if (isAuthenticated) {
          const recRes = await api.get("/users/recommendations");
          setRecommended(recRes.data);
        }
      } catch (error) {
        console.error("Error fetching homepage data:", error);
      }
    };

    fetchHomepageData();
  }, [isAuthenticated]);

  return (
    <div className="w-full pb-20">
      {/* Hero Section */}
      <div className="relative w-full h-[75vh] md:h-[85vh] overflow-hidden bg-background">
        {heroMovie ? (
          <>
            <div className="absolute inset-0">
              <img
                src={heroMovie.backdropPath || heroMovie.posterPath}
                alt={heroMovie.title}
                className="w-full h-full object-cover object-center opacity-60"
              />
              {/* Vignette Gradients */}
              <div className="absolute inset-0 bg-hero-gradient" />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent w-3/4" />
            </div>

            <div className="absolute bottom-[15%] md:bottom-[25%] left-6 md:left-12 w-full max-w-2xl z-20">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight drop-shadow-2xl"
              >
                {heroMovie.title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-sm md:text-lg text-gray-300 mb-8 line-clamp-3 drop-shadow-lg"
              >
                {heroMovie.overview}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex items-center gap-4"
              >
                <Link href={`/movie/${heroMovie._id}`}>
                  <Button size="lg" className="gap-2 font-bold px-8">
                    <Play className="w-5 h-5 fill-current" /> Play
                  </Button>
                </Link>
                <Link href={`/movie/${heroMovie._id}`}>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="gap-2 bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md"
                  >
                    <Info className="w-5 h-5" /> More Info
                  </Button>
                </Link>
              </motion.div>
            </div>
          </>
        ) : (
          <div className="w-full h-full animate-pulse bg-surface" />
        )}
      </div>

      {/* Movie Rows */}
      <div className="relative z-30 -mt-20 md:-mt-32 space-y-8 md:space-y-12">
        {isAuthenticated && recommended.length > 0 && (
          <MovieRow
            title={`Recommended for ${user?.name}`}
            movies={recommended}
          />
        )}
        <MovieRow title="Trending Now" movies={trending} />
        <MovieRow title="Recently Added" movies={allMovies} />
      </div>
    </div>
  );
}
