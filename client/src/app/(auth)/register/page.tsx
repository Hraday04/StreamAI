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

export default function RegisterPage() {
  const router = useRouter();
  const loginAction = useAuthStore((state) => state.login);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }
    if (formData.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    setIsLoading(true);
    try {
      // Provide some default preferences to help the ML engine until the user watches something
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        preferences: ["Action", "Sci-Fi"],
      };

      const { data } = await api.post("/auth/register", payload);
      loginAction(data, data.token);
      router.push("/");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Something went wrong during registration",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-background overflow-hidden py-12">
      {/* Background ambiance */}
      <div className="absolute top-0 left-0 w-full h-full bg-hero-gradient opacity-50 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10 p-8 sm:p-10 glass rounded-2xl shadow-2xl mt-10"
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
          <h2 className="text-2xl font-semibold text-white">
            Create an account
          </h2>
          <p className="text-sm text-textMuted mt-2">
            Join to get personalized recommendations
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded bg-red-500/10 border border-red-500/50 text-red-500 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            name="name"
            placeholder="John Doe"
            value={formData.name}
            onChange={handleChange}
            required
          />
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
          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
          <Button type="submit" className="w-full mt-4" isLoading={isLoading}>
            Sign Up
          </Button>
        </form>

        <p className="text-center text-sm text-textMuted mt-8">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-white hover:text-primary transition-colors font-medium"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
