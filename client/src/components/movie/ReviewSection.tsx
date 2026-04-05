"use client";
import React, { useState } from "react";
import { Star, MessageSquarePlus, Bot } from "lucide-react";
import { Button } from "../common/Button";
import { useAuthStore } from "../../store/useAuthStore";
import api from "../../lib/axios";

interface ReviewSectionProps {
  movieId: string;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ movieId }) => {
  const { isAuthenticated } = useAuthStore();

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [reviews, setReviews] = useState<any[]>([]);

  // Normally, we'd fetch existing reviews here via a GET request in a useEffect.
  // For brevity, we focus on the submission logic which triggers the ML Service.

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return setError("Review cannot be empty.");

    setIsSubmitting(true);
    setError("");

    try {
      const { data } = await api.post("/reviews", {
        movieId,
        rating,
        reviewText,
      });

      setSuccessMsg("Review submitted successfully! AI Sentiment generated.");
      setReviewText("");
      setReviews((prev) => [data, ...prev]);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-12 w-full max-w-4xl mx-auto border-t border-zinc-800 pt-10">
      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
        <MessageSquarePlus className="w-6 h-6 text-primary" />
        Audience Reviews
      </h3>

      {!isAuthenticated ? (
        <div className="p-6 rounded-lg glass text-center">
          <p className="text-textMuted mb-4">
            You must be signed in to leave a review.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-xl bg-surface border border-zinc-800/50 mb-8 space-y-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm text-textMuted font-medium">
              Your Rating:
            </span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`transition-colors ${star <= rating ? "text-yellow-500" : "text-zinc-600"}`}
              >
                <Star
                  className="w-6 h-6"
                  fill={star <= rating ? "currentColor" : "none"}
                />
              </button>
            ))}
          </div>

          <textarea
            className="w-full bg-background border border-zinc-800 rounded-lg p-4 text-textMain placeholder:text-zinc-600 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[120px]"
            placeholder="What did you think of this movie? Write a detailed review..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}
          {successMsg && <p className="text-green-500 text-sm">{successMsg}</p>}

          <Button
            type="submit"
            isLoading={isSubmitting}
            className="flex items-center gap-2"
          >
            <Bot className="w-4 h-4" /> Analyze Sentiment & Post
          </Button>
        </form>
      )}

      {/* Render Newly Posted Reviews (Showing ML Data) */}
      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev._id}
            className="p-5 rounded-lg glass flex flex-col gap-3"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                <span className="font-bold text-white">{rev.rating}/5</span>
              </div>

              {/* Display AI Sentiment Output */}
              {rev.sentiment && rev.sentiment.label && (
                <span
                  className={`text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${
                    rev.sentiment.label === "POSITIVE"
                      ? "bg-green-500/20 text-green-400"
                      : rev.sentiment.label === "NEGATIVE"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-zinc-500/20 text-zinc-400"
                  }`}
                >
                  AI: {rev.sentiment.label}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              {rev.reviewText}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
