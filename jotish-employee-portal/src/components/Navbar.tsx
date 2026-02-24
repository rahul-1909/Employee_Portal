"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  Users,
  BarChart3,
  Map,
  User,
} from "lucide-react";

export default function Navbar() {
  const { isAuthenticated, username, logout } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isAuthenticated) return null;

  const links = [
    { href: "/employees", label: "Employees", icon: Users },
    { href: "/charts", label: "Salary Chart", icon: BarChart3 },
    { href: "/map", label: "City Map", icon: Map },
  ];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${
        scrolled
          ? "top-3 mx-4 sm:mx-8 lg:mx-auto lg:max-w-6xl rounded-2xl bg-white/90 backdrop-blur-xl shadow-lg shadow-slate-200/60"
          : "bg-white/80 backdrop-blur-xl"
      }`}
    >
      <div className={`mx-auto px-4 sm:px-6 transition-all duration-500 ease-in-out ${scrolled ? "" : "max-w-7xl lg:px-8"}`}>
        <div className={`flex items-center justify-between transition-all duration-500 ease-in-out ${scrolled ? "h-14" : "h-16"}`}>
          <Link href="/employees" className="flex items-center gap-2.5 group">
            <div className={`rounded-xl overflow-hidden transition-all duration-500 ease-in-out ${scrolled ? "h-8 w-8" : "h-10 w-10"}`}>
              <img
                src="/logo.png"
                alt="Jotish Portal"
                className="h-full w-full object-cover"
              />
            </div>
            <span className={`font-bold text-violet-600 hidden sm:block transition-all duration-500 ease-in-out overflow-hidden whitespace-nowrap ${scrolled ? "w-0 opacity-0" : "w-auto opacity-100 text-lg"}`}>
              Jotish Portal
            </span>
          </Link>

          <div className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(href + "/");
              const isHovered = hoveredLink === href;
              const showLabel = isActive || isHovered;

              return (
                <Link
                  key={href}
                  href={href}
                  onMouseEnter={() => setHoveredLink(href)}
                  onMouseLeave={() => setHoveredLink(null)}
                  className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "text-violet-700 bg-violet-50"
                      : "text-slate-400 hover:text-violet-600 hover:bg-violet-50/50"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <AnimatePresence mode="wait">
                    {showLabel && (
                      <motion.span
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: "auto", opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden whitespace-nowrap hidden md:block"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl bg-violet-50 -z-10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
              <div className="h-6 w-6 rounded-full bg-violet-600 flex items-center justify-center">
                <User className="h-3 w-3 text-white" />
              </div>
              <span className="text-sm font-medium text-slate-600">{username}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
