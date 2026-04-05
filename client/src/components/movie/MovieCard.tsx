"use client";
import React from "react";
import { motion } from "framer-motion";
import { Play, Star } from "lucide-react";
import Link from "next/link";

interface MovieCardProps {
  movie: {
    _id: string;
    title: string;
    posterPath: string;
    metrics: { averageRating: number };
  };
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  return (
    <Link href={`/movie/${movie._id}`}>
      <motion.div
        whileHover={{ scale: 1.05, zIndex: 10 }}
        whileTap={{ scale: 0.95 }}
        className="relative group cursor-pointer rounded-lg overflow-hidden bg-surface aspect-[2/3] shadow-lg"
      >
        {/* Poster Image */}
        <img
          src={
            movie.posterPath ||
            "https://via.placeholder.com/300x450?text=No+Image"
          }
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />

        {/* Glassmorphic Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 backdrop-blur-[2px]">
          {/* Play Button Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center shadow-[0_0_15px_rgba(225,29,72,0.5)]">
              <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
            </div>
          </div>

          {/* Movie Details */}
          <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white font-bold truncate text-sm md:text-base">
              {movie.title}
            </h3>
            <div className="flex items-center space-x-1 mt-1">
              <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
              <span className="text-xs text-gray-300 font-medium">
                {movie.metrics?.averageRating
                  ? movie.metrics.averageRating.toFixed(1)
                  : "N/A"}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};
