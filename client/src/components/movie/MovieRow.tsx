"use client";
import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "./MovieCard";

interface MovieRowProps {
  title: string;
  movies: any[];
}

export const MovieRow: React.FC<MovieRowProps> = ({ title, movies }) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount =
        direction === "left"
          ? scrollLeft - clientWidth
          : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollAmount, behavior: "smooth" });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <div className="relative py-6 group pl-6 md:pl-12">
      <h2 className="text-xl md:text-2xl font-bold text-white mb-4 transition-colors">
        {title}
      </h2>

      {/* Navigation Chevrons */}
      <div className="absolute top-0 bottom-0 left-0 w-12 bg-gradient-to-r from-background to-transparent z-10 hidden group-hover:flex items-center justify-start opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button
          onClick={() => handleScroll("left")}
          className="p-1 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm ml-2"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
      </div>

      <div
        ref={rowRef}
        className="flex items-center space-x-4 overflow-x-auto no-scrollbar pb-4 pr-12 snap-x snap-mandatory"
      >
        {movies.map((movie) => (
          <div
            key={movie._id}
            className="w-[160px] md:w-[220px] flex-shrink-0 snap-start"
          >
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>

      <div className="absolute top-0 bottom-0 right-0 w-12 bg-gradient-to-l from-background to-transparent z-10 hidden group-hover:flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button
          onClick={() => handleScroll("right")}
          className="p-1 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm mr-2"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};
