"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEmployee } from "@/context/EmployeeContext";
import { cityCoordinates, stringToColor, getInitials, formatCurrency } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map as MapIcon,
  Users,
  MapPin,
  Search,
  X,
  Globe,
  Building2,
  DollarSign,
  ChevronRight,
  Briefcase,
  Navigation,
} from "lucide-react";

import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);
const GeoJSON = dynamic(
  () => import("react-leaflet").then((mod) => mod.GeoJSON),
  { ssr: false }
);

export default function MapPage() {
  const { employees, setSelectedEmployee } = useEmployee();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [leafletIcon, setLeafletIcon] = useState<typeof import("leaflet") | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mapRef, setMapRef] = useState<L.Map | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [bordersData, setBordersData] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
    import("leaflet").then((L) => {
      setLeafletIcon(L);
    });
    fetch("https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson")
      .then((res) => res.json())
      .then((data) => setBordersData(data))
      .catch(() => {});
  }, []);

  const cityGroups = useMemo(() => {
    const groups: Record<string, typeof employees> = {};
    employees.forEach((emp) => {
      if (!groups[emp.city]) groups[emp.city] = [];
      groups[emp.city].push(emp);
    });
    return groups;
  }, [employees]);

  const sortedCities = useMemo(
    () => Object.entries(cityGroups).sort((a, b) => b[1].length - a[1].length),
    [cityGroups]
  );

  const filteredEmployeesInCity = useMemo(() => {
    if (!selectedCity || !cityGroups[selectedCity]) return [];
    if (!searchQuery) return cityGroups[selectedCity];
    const q = searchQuery.toLowerCase();
    return cityGroups[selectedCity].filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.position.toLowerCase().includes(q)
    );
  }, [selectedCity, cityGroups, searchQuery]);

  const totalCities = Object.keys(cityGroups).length;
  const largestOffice = sortedCities.length > 0 ? sortedCities[0] : null;

  const fitAllMarkers = (map?: L.Map | null) => {
    const m = map || mapRef;
    if (!m) return;
    m.flyTo([20, 0], 2, { duration: 1.2 });
  };

  const handleCityClick = (city: string) => {
    const isDeselecting = city === selectedCity;
    setSelectedCity(isDeselecting ? null : city);
    setSearchQuery("");
    if (isDeselecting) {
      fitAllMarkers();
    } else {
      const coords = cityCoordinates[city];
      if (coords && mapRef) {
        mapRef.flyTo(coords, 5, { duration: 1.2 });
      }
    }
  };

  const handleResetView = () => {
    setSelectedCity(null);
    setSearchQuery("");
    fitAllMarkers();
  };

  const handleEmployeeClick = (emp: (typeof employees)[0]) => {
    setSelectedEmployee(emp);
    router.push(`/employees/${emp.employeeId}`);
  };

  const createIcon = (count: number, city: string, isSelected: boolean) => {
    if (!leafletIcon) return undefined;
    const pinW = isSelected ? 48 : 40;
    const pinH = isSelected ? 60 : 50;
    const labelW = Math.max(60, city.length * 7 + 16);
    const totalW = Math.max(pinW, labelW);
    const totalH = pinH + 24;
    return leafletIcon.divIcon({
      html: `<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;filter:drop-shadow(0 3px 6px rgba(124,58,237,0.25));">
        ${isSelected ? `<div style="position:absolute;top:${pinH/2 - 20}px;width:40px;height:40px;border-radius:50%;background:#8b5cf6;opacity:0.18;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>` : ""}
        <svg width="${pinW}" height="${pinH}" viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 0C9 0 0 9 0 20c0 15 20 30 20 30s20-15 20-30C40 9 31 0 20 0z" fill="${isSelected ? '#7c3aed' : '#8b5cf6'}"/>
          <circle cx="20" cy="19" r="12" fill="white" fill-opacity="0.95"/>
          <text x="20" y="23" text-anchor="middle" font-size="13" font-weight="700" fill="${isSelected ? '#7c3aed' : '#8b5cf6'}" font-family="system-ui,sans-serif">${count}</text>
        </svg>
        <div style="
          margin-top: -2px;
          background: ${isSelected ? '#7c3aed' : 'white'};
          color: ${isSelected ? 'white' : '#475569'};
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 6px;
          white-space: nowrap;
          border: 1px solid ${isSelected ? '#7c3aed' : '#e2e8f0'};
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          font-family: system-ui, sans-serif;
          letter-spacing: 0.01em;
        ">${city}</div>
      </div>`,
      className: "",
      iconSize: [totalW, totalH],
      iconAnchor: [totalW / 2, pinH],
      popupAnchor: [0, -pinH + 5],
    });
  };

  if (employees.length === 0) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-50 rounded-2xl mb-4">
              <MapIcon className="h-8 w-8 text-slate-300" />
            </div>
            <p className="text-slate-500 mb-4">
              No data loaded. Please visit the employee list first.
            </p>
            <button
              onClick={() => router.push("/employees")}
              className="px-6 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-medium shadow-lg shadow-violet-200"
            >
              Go to Employee List
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3 mb-2">
                  <div className="p-2.5 bg-violet-100 rounded-xl">
                    <Globe className="h-6 w-6 text-violet-600" />
                  </div>
                  Office Locations
                </h1>
                <p className="text-slate-500">
                  Explore {employees.length} employees across {totalCities} global offices
                </p>
              </div>
              {selectedCity && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={handleResetView}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all text-sm font-medium shadow-sm"
                >
                  <Navigation className="h-4 w-4" />
                  Reset View
                </motion.button>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6"
          >
            {[
              { label: "Total Offices", value: totalCities, icon: Building2, color: "violet" },
              { label: "Total Employees", value: employees.length, icon: Users, color: "indigo" },
              { label: "Largest Office", value: largestOffice ? largestOffice[0] : "—", icon: MapPin, color: "emerald" },
              { label: "Largest Team", value: largestOffice ? largestOffice[1].length : 0, icon: Users, color: "amber" },
            ].map(({ label, value, icon: Icon, color }, i) => (
              <div
                key={label}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500 font-medium">{label}</span>
                  <div className={`p-1.5 rounded-lg bg-${color}-50`}>
                    <Icon className={`h-3.5 w-3.5 text-${color}-500`} />
                  </div>
                </div>
                <div className="text-xl font-bold text-slate-800">{value}</div>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="mb-6"
          >
            <p className="text-xs text-slate-400 mb-2.5 font-medium tracking-wide uppercase">
              Click any location box to see more info
            </p>
            <div className="flex flex-wrap gap-2">
              {sortedCities.map(([city, emps], i) => (
                <button
                  key={city}
                  onClick={() => handleCityClick(city)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                    selectedCity === city
                      ? "bg-violet-600 text-white border-violet-600 shadow-lg shadow-violet-200"
                      : "bg-white text-slate-600 border-slate-200 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </motion.div>

          <div className="flex flex-col lg:flex-row gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${
                selectedCity ? "lg:flex-1" : "w-full"
              }`}
            >
              {isClient && leafletIcon ? (
                <div className="h-[550px] transition-all duration-300">
                  <MapContainer
                    center={[20, 0]}
                    zoom={2}
                    minZoom={2}
                    scrollWheelZoom={true}
                    style={{ height: "100%", width: "100%" }}
                    ref={(ref) => {
                      if (ref && !mapRef) {
                        setMapRef(ref);
                      }
                    }}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                      url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
                      className="map-base-tiles"
                    />
                    <TileLayer
                      url="https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png"
                      pane="overlayPane"
                    />
                    {bordersData && (
                      <GeoJSON
                        data={bordersData}
                        style={() => ({
                          color: "#8b5cf6",
                          weight: 1,
                          opacity: 0.5,
                          fillColor: "transparent",
                          fillOpacity: 0,
                        })}
                      />
                    )}
                    {Object.entries(cityGroups).map(([city, emps]) => {
                      const coords = cityCoordinates[city];
                      if (!coords) return null;
                      const isSelected = selectedCity === city;
                      return (
                        <Marker
                          key={city}
                          position={coords}
                          icon={createIcon(emps.length, city, isSelected)}
                          eventHandlers={{
                            click: () => handleCityClick(city),
                          }}
                        />
                      );
                    })}
                  </MapContainer>
                </div>
              ) : (
                <div className="h-[550px] flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500 mx-auto mb-4"></div>
                    <p className="text-sm text-slate-500">Loading map...</p>
                  </div>
                </div>
              )}
            </motion.div>

            <AnimatePresence>
              {selectedCity && cityGroups[selectedCity] && (
                <motion.div
                  initial={{ opacity: 0, x: 40, width: 0 }}
                  animate={{ opacity: 1, x: 0, width: "auto" }}
                  exit={{ opacity: 0, x: 40, width: 0 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="lg:w-[340px] shrink-0"
                >
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden h-[550px] flex flex-col">
                    <div className="p-5 border-b border-slate-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md"
                            style={{ backgroundColor: stringToColor(selectedCity) }}
                          >
                            {cityGroups[selectedCity].length}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 text-lg">{selectedCity}</h3>
                            <p className="text-xs text-slate-500">
                              {cityGroups[selectedCity].length} team member{cityGroups[selectedCity].length > 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => { setSelectedCity(null); setSearchQuery(""); }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <input
                          ref={searchRef}
                          type="text"
                          placeholder="Search employees..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => { setSearchQuery(""); searchRef.current?.focus(); }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                      {filteredEmployeesInCity.length === 0 ? (
                        <div className="p-6 text-center">
                          <Search className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-sm text-slate-500">No employees match your search</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {filteredEmployeesInCity.map((emp, i) => (
                            <motion.button
                              key={emp.employeeId}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.03 * i, duration: 0.3 }}
                              onClick={() => handleEmployeeClick(emp)}
                              className="w-full flex items-center gap-3 p-4 hover:bg-violet-50/50 transition-all group text-left"
                            >
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm group-hover:shadow-md transition-shadow"
                                style={{ backgroundColor: stringToColor(emp.name) }}
                              >
                                {getInitials(emp.name)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-semibold text-slate-800 group-hover:text-violet-700 transition-colors truncate">
                                  {emp.name}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-slate-500 flex items-center gap-1 truncate">
                                    <Briefcase className="h-3 w-3 shrink-0" />
                                    {emp.position}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-sm font-bold text-emerald-600">{emp.salary}</div>
                                <div className="text-[10px] text-slate-400 mt-0.5">#{emp.employeeId}</div>
                              </div>
                              <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-violet-500 shrink-0 group-hover:translate-x-0.5 transition-all" />
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          Showing {filteredEmployeesInCity.length} of {cityGroups[selectedCity].length}
                        </span>
                        <span className="font-medium text-emerald-600">
                          {formatCurrency(
                            filteredEmployeesInCity.reduce((s, e) => s + e.salaryNumber, 0) /
                              (filteredEmployeesInCity.length || 1)
                          )}{" "}
                          avg
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes ping {
          0% { transform: scale(1); opacity: 0.3; }
          75%, 100% { transform: scale(1.8); opacity: 0; }
        }
      `}</style>
    </ProtectedRoute>
  );
}
