"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle,
  XCircle,
  ShieldCheck,
} from "lucide-react";

const KEYBOARD_SEQUENCES = [
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
  "1234567890",
  "0987654321",
  "poiuytrewq",
  "lkjhgfdsa",
  "mnbvcxz",
  "qwerty",
  "asdfgh",
  "zxcvbn",
  "123456",
  "654321",
  "abcdef",
  "fedcba",
];

function containsSequentialKeys(value: string): boolean {
  const lower = value.toLowerCase();
  for (const seq of KEYBOARD_SEQUENCES) {
    for (let i = 0; i <= seq.length - 4; i++) {
      if (lower.includes(seq.substring(i, i + 4))) {
        return true;
      }
    }
  }
  return false;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

function validateUsername(value: string): ValidationResult {
  const errors: string[] = [];
  if (value.length === 0) {
    errors.push("Username is required");
  } else {
    if (!/^[a-zA-Z0-9]+$/.test(value)) {
      errors.push("Only letters (A-Z, a-z) and numbers (0-9) allowed");
    }
    if (value.length < 3) {
      errors.push("Must be at least 3 characters");
    }
  }
  return { isValid: errors.length === 0, errors };
}

function validatePassword(value: string): { isValid: boolean; checks: { label: string; passed: boolean }[] } {
  const checks = [
    { label: "At least 7 characters", passed: value.length >= 7 },
    { label: "Contains uppercase letter (A-Z)", passed: /[A-Z]/.test(value) },
    { label: "Contains lowercase letter (a-z)", passed: /[a-z]/.test(value) },
    { label: "Contains number (0-9)", passed: /[0-9]/.test(value) },
    { label: "No sequential keyboard patterns", passed: value.length === 0 || !containsSequentialKeys(value) },
  ];
  return { isValid: checks.every((c) => c.passed) && value.length > 0, checks };
}

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState({ username: false, password: false });
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (isAuthenticated) {
      router.push("/employees");
    }
  }, [isAuthenticated, router]);

  const usernameValidation = validateUsername(username);
  const passwordValidation = validatePassword(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ username: true, password: true });
    setError("");

    if (!usernameValidation.isValid) {
      setError("Please fix username errors before submitting");
      return;
    }
    if (!passwordValidation.isValid) {
      setError("Please fix password errors before submitting");
      return;
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    const success = login(username, password);
    if (success) {
      router.push("/employees");
    } else {
      setError("Invalid credentials. Please check username and password.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-indigo-50/40 to-violet-50/60 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-100/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-50/30 rounded-full blur-3xl"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl overflow-hidden mb-4">
            <img src="/logo.png" alt="Jotish Portal" className="h-full w-full object-cover" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800">
            Welcome Back
          </h1>
          <p className="text-slate-500 mt-2">Sign in to Jotish Employee Portal</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, username: true }))}
                  className={`w-full pl-11 pr-4 py-3 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    touched.username && !usernameValidation.isValid
                      ? "border-red-300 focus:ring-red-200 focus:border-red-400"
                      : touched.username && usernameValidation.isValid && username.length > 0
                        ? "border-emerald-300 focus:ring-emerald-200 focus:border-emerald-400"
                        : "border-slate-200 focus:ring-violet-500/30 focus:border-violet-400"
                  }`}
                  placeholder="Enter your username"
                  required
                  autoFocus
                />
                {touched.username && username.length > 0 && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {usernameValidation.isValid ? (
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-400" />
                    )}
                  </div>
                )}
              </div>
              <AnimatePresence>
                {touched.username && !usernameValidation.isValid && username.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-1 overflow-hidden"
                  >
                    {usernameValidation.errors.map((err) => (
                      <p key={err} className="text-xs text-red-500 flex items-center gap-1.5">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {err}
                      </p>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              <p className="text-[11px] text-slate-400">Only letters and numbers allowed</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                  className={`w-full pl-11 pr-12 py-3 bg-slate-50 border rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    touched.password && !passwordValidation.isValid && password.length > 0
                      ? "border-red-300 focus:ring-red-200 focus:border-red-400"
                      : touched.password && passwordValidation.isValid
                        ? "border-emerald-300 focus:ring-emerald-200 focus:border-emerald-400"
                        : "border-slate-200 focus:ring-violet-500/30 focus:border-violet-400"
                  }`}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              <AnimatePresence>
                {(touched.password || password.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-1.5 overflow-hidden"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
                      <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Password Requirements</span>
                    </div>
                    {passwordValidation.checks.map(({ label, passed }) => (
                      <div key={label} className="flex items-center gap-2">
                        {passed ? (
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                        )}
                        <span className={`text-xs ${passed ? "text-emerald-600" : "text-slate-400"}`}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-200 hover:shadow-violet-300 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center">
              Demo credentials:{" "}
              <span className="text-violet-500 font-mono font-medium">testuser</span>
              {" / "}
              <span className="text-violet-500 font-mono font-medium">Test123</span>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
