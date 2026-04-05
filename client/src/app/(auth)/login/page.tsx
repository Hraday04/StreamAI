"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import api from "../../../lib/axios";
import { useAuthStore } from "../../../store/useAuthStore";
import { Button } from "../../../components/common/Button";
import { Input } from "../../../components/common/Input";

export default function LoginPage() {
  const router = useRouter();
  const loginAction = useAuthStore((state) => state.login);

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return setError("Please fill in all fields");
    }

    setIsLoading(true);
    try {
      const { data } = await api.post("/auth/login", formData);
      // data contains: _id, name, email, profilePicture, token
      loginAction(data, data.token);
      router.push("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-background overflow-hidden">
      {/* Background ambiance */}
      <div className="absolute top-0 left-0 w-full h-full bg-hero-gradient opacity-50 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10 p-8 sm:p-10 glass rounded-2xl shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
            </div>
            <span className="text-3xl font-bold tracking-tight text-white">
              Stream<span className="text-primary">AI</span>
            </span>
          </Link>
          <h2 className="text-2xl font-semibold text-white">Welcome back</h2>
          <p className="text-sm text-textMuted mt-2">
            Sign in to continue watching
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded bg-red-500/10 border border-red-500/50 text-red-500 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-textMuted mt-8">
          New to StreamAI?{" "}
          <Link
            href="/register"
            className="text-white hover:text-primary transition-colors font-medium"
          >
            Sign up now
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
