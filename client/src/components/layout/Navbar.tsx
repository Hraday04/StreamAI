"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "../../store/useAuthStore";
import { Search, Bell, User, LogOut } from "lucide-react";
import { Button } from "../common/Button";
import { Play } from "lucide-react";
import { SearchResultsDropdown } from "../search/SearchResultsDropdown";

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const { user, isAuthenticated, logout } = useAuthStore();

  // Handle Scroll Effect for Glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/80 backdrop-blur-lg shadow-xl border-b border-white/10"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Main Links */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-pink-600 flex items-center justify-center shadow-lg">
                <Play
                  className="w-5 h-5 text-white ml-0.5"
                  fill="currentColor"
                />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                Stream<span className="text-primary">AI</span>
              </span>
            </Link>

            {isAuthenticated && (
              <div className="hidden md:flex space-x-8 text-base font-semibold text-textMuted">
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <Link
                  href="/trending"
                  className="hover:text-white transition-colors"
                >
                  Trending
                </Link>
                <Link
                  href="/watchlist"
                  className="hover:text-white transition-colors"
                >
                  Watchlist
                </Link>
              </div>
            )}
          </div>

          {/* Right Side Icons & Auth */}
          <div className="flex items-center gap-4">
            <button
              className="text-textMuted hover:text-white transition"
              onClick={() => setShowSearch((prev) => !prev)}
              aria-label="Open search"
            >
              <Search className="w-5 h-5" />
            </button>
            {showSearch && (
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search movies, shows..."
                  className="ml-2 w-48 md:w-64 px-4 py-2 rounded-lg bg-surface border border-zinc-700 text-textMain placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all duration-200 shadow-lg"
                />
                {/* Search Results Dropdown */}
                <SearchResultsDropdown
                  query={searchValue}
                  show={showSearch}
                  onResultClick={() => setShowSearch(false)}
                />
              </div>
            )}

            {isAuthenticated ? (
              <>
             
                <div className="relative group cursor-pointer">
                  <img
                    src={user?.profilePicture}
                    alt="Profile"
                    className="w-9 h-9 rounded-md object-cover border border-zinc-700"
                  />
                  {/* Dropdown */}
                  <div className="absolute right-0 mt-2 w-48 py-2 bg-surface rounded-md shadow-xl border border-zinc-800 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all">
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-textMuted hover:text-white hover:bg-zinc-800 flex items-center gap-2"
                    >
                      <User className="w-4 h-4" /> Profile
                    </Link>
                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-zinc-800 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Link href="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary">Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
