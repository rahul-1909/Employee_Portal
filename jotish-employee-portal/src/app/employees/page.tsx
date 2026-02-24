"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEmployee } from "@/context/EmployeeContext";
import { parseApiData, getInitials, stringToColor, formatCurrency } from "@/lib/utils";
import { Employee } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Hash,
  Users,
  TrendingUp,
  Building2,
  ArrowUpDown,
  SlidersHorizontal,
  X,
  Filter,
  RotateCcw,
} from "lucide-react";

export default function EmployeesPage() {
  const { employees, setEmployees } = useEmployee();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<keyof Employee>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [perPage, setPerPage] = useState(10);
  const searchRef = useRef<HTMLInputElement>(null);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [positionDropdownOpen, setPositionDropdownOpen] = useState(false);
  const [perPageDropdownOpen, setPerPageDropdownOpen] = useState(false);
  const cityDropdownRef = useRef<HTMLDivElement>(null);
  const positionDropdownRef = useRef<HTMLDivElement>(null);
  const perPageDropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setSelectedEmployee } = useEmployee();

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          "https://backend.jotish.in/backend_dev/gettabledata.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: "test", password: "123456" }),
          }
        );
        const data = await res.json();
        const parsed = parseApiData(data);
        setEmployees(parsed);
      } catch {
        console.error("Failed to fetch employee data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [setEmployees]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target as Node)) setCityDropdownOpen(false);
      if (positionDropdownRef.current && !positionDropdownRef.current.contains(e.target as Node)) setPositionDropdownOpen(false);
      if (perPageDropdownRef.current && !perPageDropdownRef.current.contains(e.target as Node)) setPerPageDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const uniqueCitiesList = useMemo(
    () => {
      const pool = selectedPosition
        ? employees.filter((e) => e.position === selectedPosition)
        : employees;
      return [...new Set(pool.map((e) => e.city))].sort();
    },
    [employees, selectedPosition]
  );
  const uniquePositionsList = useMemo(
    () => {
      const pool = selectedCity
        ? employees.filter((e) => e.city === selectedCity)
        : employees;
      return [...new Set(pool.map((e) => e.position))].sort();
    },
    [employees, selectedCity]
  );

  const filtered = useMemo(() => {
    return employees.filter((emp) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        emp.name.toLowerCase().includes(searchLower) ||
        emp.position.toLowerCase().includes(searchLower) ||
        emp.city.toLowerCase().includes(searchLower) ||
        emp.employeeId.includes(search);

      const matchesCity = !selectedCity || emp.city === selectedCity;
      const matchesPosition = !selectedPosition || emp.position === selectedPosition;

      const minSal = salaryMin ? parseFloat(salaryMin) : 0;
      const maxSal = salaryMax ? parseFloat(salaryMax) : Infinity;
      const matchesSalary = emp.salaryNumber >= minSal && emp.salaryNumber <= maxSal;

      return matchesSearch && matchesCity && matchesPosition && matchesSalary;
    });
  }, [employees, search, selectedCity, selectedPosition, salaryMin, salaryMax]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let aVal: string | number = a[sortField];
      let bVal: string | number = b[sortField];
      if (sortField === "salaryNumber") {
        aVal = a.salaryNumber;
        bVal = b.salaryNumber;
      }
      if (typeof aVal === "string") {
        return sortDir === "asc"
          ? aVal.localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal);
      }
      return sortDir === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const activeFilterCount = [selectedCity, selectedPosition, salaryMin, salaryMax].filter(Boolean).length;

  const clearAllFilters = () => {
    setSearch("");
    setSelectedCity("");
    setSelectedPosition("");
    setSalaryMin("");
    setSalaryMax("");
    setCurrentPage(1);
  };

  const toggleSort = (field: keyof Employee) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setCurrentPage(1);
  };

  const handleRowClick = (emp: Employee) => {
    setSelectedEmployee(emp);
    router.push(`/employees/${emp.employeeId}`);
  };

  const totalSalary = employees.reduce((s, e) => s + e.salaryNumber, 0);
  const avgSalary = employees.length > 0 ? totalSalary / employees.length : 0;
  const uniqueCities = new Set(employees.map((e) => e.city)).size;

  const SortIcon = ({ field }: { field: keyof Employee }) => {
    if (sortField !== field)
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortDir === "asc" ? (
      <ChevronUp className="h-3.5 w-3.5 text-violet-500" />
    ) : (
      <ChevronDown className="h-3.5 w-3.5 text-violet-500" />
    );
  };

  const statColors = [
    { bg: "bg-indigo-50", iconBg: "bg-indigo-100", text: "text-indigo-600" },
    { bg: "bg-emerald-50", iconBg: "bg-emerald-100", text: "text-emerald-600" },
    { bg: "bg-violet-50", iconBg: "bg-violet-100", text: "text-violet-600" },
    { bg: "bg-amber-50", iconBg: "bg-amber-100", text: "text-amber-600" },
  ];

  const getPaginationRange = () => {
    const delta = 2;
    const range: (number | string)[] = [];
    const left = Math.max(2, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);

    range.push(1);
    if (left > 2) range.push("...");
    for (let i = left; i <= right; i++) range.push(i);
    if (right < totalPages - 1) range.push("...");
    if (totalPages > 1) range.push(totalPages);
    return range;
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-slate-800 mb-2">
              Employee Directory
            </h1>
            <p className="text-slate-500">
              Browse and manage employee information
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                label: "Total Employees",
                value: employees.length,
                icon: Users,
              },
              {
                label: "Avg. Salary",
                value: formatCurrency(avgSalary),
                icon: TrendingUp,
              },
              {
                label: "Total Payroll",
                value: formatCurrency(totalSalary),
                icon: DollarSign,
              },
              {
                label: "Offices",
                value: uniqueCities,
                icon: Building2,
              },
            ].map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.4 }}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:shadow-slate-100 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-500">{label}</span>
                  <div className={`p-2 rounded-lg ${statColors[i].iconBg}`}>
                    <Icon className={`h-4 w-4 ${statColors[i].text}`} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-slate-800">{value}</div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="bg-white border border-slate-200 rounded-2xl shadow-sm mb-6"
          >
            <div className="p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search by name, position, city, or ID..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
                />
                {search && (
                  <button
                    onClick={() => { setSearch(""); setCurrentPage(1); searchRef.current?.focus(); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  showFilters || activeFilterCount > 0
                    ? "bg-violet-50 border-violet-200 text-violet-700"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div ref={perPageDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => { setPerPageDropdownOpen(!perPageDropdownOpen); setCityDropdownOpen(false); setPositionDropdownOpen(false); }}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 transition-all cursor-pointer min-w-[110px] ${
                    perPageDropdownOpen ? "ring-2 ring-violet-500/20 border-violet-400" : ""
                  }`}
                >
                  <span>{perPage} / page</span>
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${perPageDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                {perPageDropdownOpen && (
                  <div className="absolute z-50 mt-1.5 w-full bg-white border border-violet-100 rounded-xl shadow-xl shadow-violet-100/50 overflow-hidden">
                    {[5, 10, 20, 50].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => { setPerPage(val); setCurrentPage(1); setPerPageDropdownOpen(false); }}
                        className={`w-full text-left px-4 py-3 text-sm transition-all duration-150 ${
                          val !== 5 ? "border-t border-violet-50" : ""
                        } ${
                          perPage === val
                            ? "bg-violet-600 text-white font-semibold"
                            : "text-slate-700 hover:bg-violet-50 hover:text-violet-700 hover:pl-5"
                        }`}
                      >
                        {val} / page
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="hidden lg:flex items-center gap-1.5 text-sm text-slate-500 whitespace-nowrap">
                <Filter className="h-3.5 w-3.5" />
                {filtered.length} of {employees.length}
              </div>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="overflow-visible"
                >
                  <div className="px-4 pb-4 border-t border-slate-100 pt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                          <MapPin className="h-3 w-3" />
                          City
                        </label>
                        <div ref={cityDropdownRef} className="relative">
                          <button
                            type="button"
                            onClick={() => { setCityDropdownOpen(!cityDropdownOpen); setPositionDropdownOpen(false); setPerPageDropdownOpen(false); }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-xl text-sm transition-all cursor-pointer ${
                              selectedCity
                                ? "bg-violet-50 border-violet-200 text-violet-700"
                                : "bg-slate-50 border-slate-200 text-slate-600"
                            } ${cityDropdownOpen ? "ring-2 ring-violet-500/20 border-violet-400" : ""}`}
                          >
                            <span className={selectedCity ? "font-medium" : ""}>{selectedCity || "All Cities"}</span>
                            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${cityDropdownOpen ? "rotate-180" : ""}`} />
                          </button>
                          {cityDropdownOpen && (
                            <div className="absolute z-50 mt-1.5 w-full bg-white border border-violet-100 rounded-xl shadow-xl shadow-violet-100/50 overflow-hidden">
                              <div className="max-h-64 overflow-y-auto">
                                <button
                                  type="button"
                                  onClick={() => { setSelectedCity(""); setCurrentPage(1); setCityDropdownOpen(false); }}
                                  className={`w-full text-left px-4 py-3 text-sm font-semibold transition-all duration-150 ${
                                    !selectedCity
                                      ? "bg-violet-600 text-white"
                                      : "text-slate-700 hover:bg-violet-50 hover:text-violet-700 hover:pl-5"
                                  }`}
                                >
                                  All Cities
                                </button>
                                {uniqueCitiesList.map((city) => (
                                  <button
                                    key={city}
                                    type="button"
                                    onClick={() => { setSelectedCity(city); setCurrentPage(1); setCityDropdownOpen(false); }}
                                    className={`w-full text-left px-4 py-3 text-sm transition-all duration-150 border-t border-violet-50 ${
                                      selectedCity === city
                                        ? "bg-violet-600 text-white font-semibold"
                                        : "text-slate-700 hover:bg-violet-50 hover:text-violet-700 hover:pl-5"
                                    }`}
                                  >
                                    {city}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                          <Briefcase className="h-3 w-3" />
                          Position
                        </label>
                        <div ref={positionDropdownRef} className="relative">
                          <button
                            type="button"
                            onClick={() => { setPositionDropdownOpen(!positionDropdownOpen); setCityDropdownOpen(false); setPerPageDropdownOpen(false); }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-xl text-sm transition-all cursor-pointer ${
                              selectedPosition
                                ? "bg-violet-50 border-violet-200 text-violet-700"
                                : "bg-slate-50 border-slate-200 text-slate-600"
                            } ${positionDropdownOpen ? "ring-2 ring-violet-500/20 border-violet-400" : ""}`}
                          >
                            <span className={`${selectedPosition ? "font-medium" : ""} truncate`}>{selectedPosition || "All Positions"}</span>
                            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${positionDropdownOpen ? "rotate-180" : ""}`} />
                          </button>
                          {positionDropdownOpen && (
                            <div className="absolute z-50 mt-1.5 w-full min-w-[220px] bg-white border border-violet-100 rounded-xl shadow-xl shadow-violet-100/50 overflow-hidden">
                              <div className="max-h-72 overflow-y-auto">
                                <button
                                  type="button"
                                  onClick={() => { setSelectedPosition(""); setCurrentPage(1); setPositionDropdownOpen(false); }}
                                  className={`w-full text-left px-4 py-3 text-sm font-semibold transition-all duration-150 ${
                                    !selectedPosition
                                      ? "bg-violet-600 text-white"
                                      : "text-slate-700 hover:bg-violet-50 hover:text-violet-700 hover:pl-5"
                                  }`}
                                >
                                  All Positions
                                </button>
                                {uniquePositionsList.map((pos) => (
                                  <button
                                    key={pos}
                                    type="button"
                                    onClick={() => { setSelectedPosition(pos); setCurrentPage(1); setPositionDropdownOpen(false); }}
                                    className={`w-full text-left px-4 py-3 text-sm transition-all duration-150 border-t border-violet-50 ${
                                      selectedPosition === pos
                                        ? "bg-violet-600 text-white font-semibold"
                                        : "text-slate-700 hover:bg-violet-50 hover:text-violet-700 hover:pl-5"
                                    }`}
                                  >
                                    {pos}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                          <DollarSign className="h-3 w-3" />
                          Min Salary
                        </label>
                        <input
                          type="number"
                          placeholder="e.g. 30000"
                          value={salaryMin}
                          onChange={(e) => { setSalaryMin(e.target.value); setCurrentPage(1); }}
                          className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all ${
                            salaryMin
                              ? "bg-violet-50 border-violet-200 text-violet-700"
                              : "bg-slate-50 border-slate-200 text-slate-600"
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                          <DollarSign className="h-3 w-3" />
                          Max Salary
                        </label>
                        <input
                          type="number"
                          placeholder="e.g. 100000"
                          value={salaryMax}
                          onChange={(e) => { setSalaryMax(e.target.value); setCurrentPage(1); }}
                          className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all ${
                            salaryMax
                              ? "bg-violet-50 border-violet-200 text-violet-700"
                              : "bg-slate-50 border-slate-200 text-slate-600"
                          }`}
                        />
                      </div>
                    </div>

                    {activeFilterCount > 0 && (
                      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                        <span className="text-xs text-slate-500 font-medium">Active:</span>
                        {selectedCity && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-50 text-violet-700 text-xs font-medium rounded-lg border border-violet-200">
                            <MapPin className="h-3 w-3" />
                            {selectedCity}
                            <button onClick={() => { setSelectedCity(""); setCurrentPage(1); }} className="ml-0.5 hover:text-violet-900">
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        )}
                        {selectedPosition && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-50 text-violet-700 text-xs font-medium rounded-lg border border-violet-200">
                            <Briefcase className="h-3 w-3" />
                            {selectedPosition}
                            <button onClick={() => { setSelectedPosition(""); setCurrentPage(1); }} className="ml-0.5 hover:text-violet-900">
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        )}
                        {salaryMin && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-50 text-violet-700 text-xs font-medium rounded-lg border border-violet-200">
                            <DollarSign className="h-3 w-3" />
                            Min: {formatCurrency(Number(salaryMin))}
                            <button onClick={() => { setSalaryMin(""); setCurrentPage(1); }} className="ml-0.5 hover:text-violet-900">
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        )}
                        {salaryMax && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-50 text-violet-700 text-xs font-medium rounded-lg border border-violet-200">
                            <DollarSign className="h-3 w-3" />
                            Max: {formatCurrency(Number(salaryMax))}
                            <button onClick={() => { setSalaryMax(""); setCurrentPage(1); }} className="ml-0.5 hover:text-violet-900">
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        )}
                        <button
                          onClick={clearAllFilters}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Clear All
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-50 rounded-2xl mb-4">
                <Search className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No results found</h3>
              <p className="text-sm text-slate-500 mb-4">
                Try adjusting your search or filters to find what you are looking for.
              </p>
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-violet-50 text-violet-600 rounded-xl text-sm font-medium hover:bg-violet-100 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Reset All Filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50">
                      {[
                        { field: "name" as keyof Employee, label: "Employee", icon: Users },
                        { field: "position" as keyof Employee, label: "Position", icon: Briefcase },
                        { field: "city" as keyof Employee, label: "City", icon: MapPin },
                        { field: "employeeId" as keyof Employee, label: "ID", icon: Hash },
                        { field: "startDate" as keyof Employee, label: "Start Date", icon: Calendar },
                        { field: "salaryNumber" as keyof Employee, label: "Salary", icon: DollarSign },
                      ].map(({ field, label, icon: Icon }) => (
                        <th
                          key={field}
                          onClick={() => toggleSort(field)}
                          className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 transition-colors select-none"
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="h-3.5 w-3.5" />
                            {label}
                            <SortIcon field={field} />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((emp, idx) => (
                      <tr
                        key={emp.employeeId + idx}
                        onClick={() => handleRowClick(emp)}
                        className="border-b border-slate-100 hover:bg-violet-50/40 cursor-pointer transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                              style={{ backgroundColor: stringToColor(emp.name) }}
                            >
                              {getInitials(emp.name)}
                            </div>
                            <span className="font-medium text-slate-800 group-hover:text-violet-600 transition-colors">
                              {emp.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {emp.position}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {emp.city}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-slate-500">
                            #{emp.employeeId}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {emp.startDate}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold text-emerald-600">
                            {emp.salary}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/30 gap-3">
                  <p className="text-sm text-slate-500">
                    Showing{" "}
                    <span className="font-medium text-slate-700">
                      {(currentPage - 1) * perPage + 1}
                    </span>
                    {" - "}
                    <span className="font-medium text-slate-700">
                      {Math.min(currentPage * perPage, sorted.length)}
                    </span>
                    {" of "}
                    <span className="font-medium text-slate-700">{sorted.length}</span>
                    {" results"}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="p-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {getPaginationRange().map((page, i) =>
                      typeof page === "string" ? (
                        <span key={`dots-${i}`} className="px-2 text-slate-400 text-sm">
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                            currentPage === page
                              ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                              : "text-slate-500 hover:bg-slate-100 bg-white border border-slate-200"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                    <button
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="p-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
