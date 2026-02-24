"use client";

import React from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEmployee } from "@/context/EmployeeContext";
import { motion } from "framer-motion";
import { ArrowLeft, BarChart3 } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Radar, PolarArea } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend
);

export default function ChartsPage() {
  const { employees } = useEmployee();
  const router = useRouter();

  if (employees.length === 0) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-500 mb-4">
              No data loaded. Please visit the employee list first.
            </p>
            <button
              onClick={() => router.push("/employees")}
              className="px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium"
            >
              Go to Employee List
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const first10 = employees.slice(0, 10);

  const barData = {
    labels: first10.map((e) => e.name.split(" ")[0]),
    datasets: [
      {
        label: "Salary ($)",
        data: first10.map((e) => e.salaryNumber),
        backgroundColor: first10.map(
          (_, i) =>
            `hsla(${230 + i * 12}, 70%, 60%, 0.7)`
        ),
        borderColor: first10.map(
          (_, i) =>
            `hsla(${230 + i * 12}, 70%, 60%, 1)`
        ),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "Salary of First 10 Employees",
        color: "#1e293b",
        font: { size: 18, weight: "bold" as const },
        padding: { bottom: 24 },
      },
      tooltip: {
        backgroundColor: "#ffffff",
        titleColor: "#1e293b",
        bodyColor: "#64748b",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: (ctx: unknown) => {
            const item = ctx as { parsed: { y: number | null } };
            return `Salary: $${(item.parsed.y ?? 0).toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#64748b", font: { size: 12 } },
      },
      y: {
        grid: { color: "#f1f5f9" },
        ticks: {
          color: "#64748b",
          callback: (value: unknown) => `$${Number(value).toLocaleString()}`,
        },
      },
    },
  };

  const cityMap: Record<string, number> = {};
  employees.forEach((e) => {
    cityMap[e.city] = (cityMap[e.city] || 0) + 1;
  });
  const cities = Object.keys(cityMap).sort(
    (a, b) => cityMap[b] - cityMap[a]
  );

  const polarData = {
    labels: cities,
    datasets: [
      {
        label: "Employees",
        data: cities.map((c) => cityMap[c]),
        backgroundColor: cities.map(
          (_, i) =>
            `hsla(${260 + i * 35}, 60%, 60%, 0.55)`
        ),
        borderColor: cities.map(
          (_, i) =>
            `hsla(${260 + i * 35}, 60%, 60%, 1)`
        ),
        borderWidth: 2,
      },
    ],
  };

  const polarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          color: "#64748b",
          padding: 16,
          usePointStyle: true,
          pointStyle: "circle",
          font: { size: 12 },
        },
      },
      title: {
        display: true,
        text: "Employees by City",
        color: "#1e293b",
        font: { size: 18, weight: "bold" as const },
        padding: { bottom: 16 },
      },
      tooltip: {
        backgroundColor: "#ffffff",
        titleColor: "#1e293b",
        bodyColor: "#64748b",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      r: {
        grid: { color: "#f1f5f9" },
        ticks: { display: false },
      },
    },
  };

  const topEarners = [...employees]
    .sort((a, b) => b.salaryNumber - a.salaryNumber)
    .slice(0, 10);

  const radarData = {
    labels: topEarners.map((e) => e.name.split(" ")[0]),
    datasets: [
      {
        label: "Salary ($)",
        data: topEarners.map((e) => e.salaryNumber),
        fill: true,
        backgroundColor: "hsla(250, 70%, 60%, 0.15)",
        borderColor: "hsla(250, 70%, 60%, 1)",
        borderWidth: 2.5,
        pointBackgroundColor: "#fff",
        pointBorderColor: "hsla(250, 70%, 60%, 1)",
        pointBorderWidth: 2.5,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: "hsla(250, 70%, 60%, 1)",
        pointHoverBorderColor: "#fff",
        pointHoverBorderWidth: 3,
      },
    ],
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "Top 10 Highest Paid Employees",
        color: "#1e293b",
        font: { size: 18, weight: "bold" as const },
        padding: { bottom: 16 },
      },
      tooltip: {
        backgroundColor: "#ffffff",
        titleColor: "#1e293b",
        bodyColor: "#64748b",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: (ctx: unknown) => {
            const item = ctx as { raw: number };
            return ` Salary: $${(item.raw ?? 0).toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      r: {
        grid: { color: "#f1f5f9" },
        angleLines: { color: "#e2e8f0" },
        pointLabels: {
          color: "#64748b",
          font: { size: 11, weight: "bold" as const },
        },
        ticks: {
          display: false,
          stepSize: 20000,
        },
        suggestedMin: 0,
      },
    },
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
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3 mb-2">
              <BarChart3 className="h-8 w-8 text-indigo-500" />
              Salary Analytics
            </h1>
            <p className="text-slate-500">
              Visual breakdown of employee salary data
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 lg:col-span-2 shadow-sm"
            >
              <div className="h-[400px]">
                <Bar data={barData} options={barOptions} />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
            >
              <div className="h-[400px]">
                <Radar data={radarData} options={radarOptions} />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
            >
              <div className="h-[400px]">
                <PolarArea data={polarData} options={polarOptions} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
