"use client";
import React, { useEffect, useRef } from "react";
import api from "../../lib/axios";

interface VideoPlayerProps {
  movieId: string;
  streamUrl: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  movieId,
  streamUrl,
}) => {
  const watchTimeRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      watchTimeRef.current += 10;
      if (watchTimeRef.current % 30 === 0) {
        api
          .post(`/movies/${movieId}/history`, {
            progress: watchTimeRef.current,
            duration: 7200,
          })
          .catch(() => {});
      }
    }, 10000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [movieId]);

  if (!streamUrl) {
    return (
      <div className="w-full aspect-video bg-surface rounded-xl flex items-center justify-center border border-zinc-800">
        <p className="text-textMuted">No stream URL available.</p>
      </div>
    );
  }

  // --- SMART URL FORMATTER ---
  let finalUrl = streamUrl;

  // Convert standard YouTube links to Embed links automatically
  if (finalUrl.includes("youtube.com/watch?v=")) {
    finalUrl = finalUrl.replace("watch?v=", "embed/").split("&")[0];
  } else if (finalUrl.includes("youtu.be/")) {
    finalUrl = finalUrl
      .replace("youtu.be/", "www.youtube.com/embed/")
      .split("?")[0];
  }

  const isDirectVideo = finalUrl.endsWith(".mp4") || finalUrl.endsWith(".webm");

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl shadow-primary/10 border border-zinc-800">
      {isDirectVideo ? (
        <video
          src={finalUrl}
          controls
          autoPlay
          className="w-full h-full object-contain"
          controlsList="nodownload"
        />
      ) : (
        <iframe
          src={finalUrl}
          className="absolute top-0 left-0 w-full h-full"
          allowFullScreen
          title="Movie Player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      )}
    </div>
  );
};
