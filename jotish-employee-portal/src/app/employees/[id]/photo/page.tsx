"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEmployee } from "@/context/EmployeeContext";
import { motion } from "framer-motion";
import { ArrowLeft, Download, RotateCcw, Image as ImageIcon, Camera } from "lucide-react";

export default function PhotoResultPage() {
  const { capturedPhoto, selectedEmployee } = useEmployee();
  const router = useRouter();
  const params = useParams();

  if (!capturedPhoto) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-50 rounded-2xl mb-4">
              <ImageIcon className="h-10 w-10 text-slate-300" />
            </div>
            <p className="text-slate-500 mb-4">No photo captured yet.</p>
            <button
              onClick={() => router.back()}
              className="px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium"
            >
              Go Back
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const downloadPhoto = () => {
    const link = document.createElement("a");
    link.href = capturedPhoto;
    link.download = `employee-${params.id || "photo"}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-8 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Details
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="px-8 py-6 border-b border-slate-100">
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-50">
                  <ImageIcon className="h-5 w-5 text-indigo-500" />
                </div>
                Captured Photo
              </h1>
              {selectedEmployee && (
                <p className="text-slate-500 mt-1 ml-12">
                  Photo for {selectedEmployee.name}
                </p>
              )}
            </div>

            <div className="p-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="relative rounded-xl overflow-hidden bg-slate-100 max-w-lg mx-auto shadow-lg"
              >
                <img
                  src={capturedPhoto}
                  alt="Captured employee photo"
                  className="w-full rounded-xl"
                />
                <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs text-white inline-flex items-center gap-1.5">
                  <Camera className="h-3 w-3" />
                  {new Date().toLocaleString()}
                </div>
              </motion.div>
            </div>

            <div className="px-8 pb-8 flex justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={downloadPhoto}
                className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-200 transition-all inline-flex items-center gap-2"
              >
                <Download className="h-5 w-5" />
                Download Photo
              </motion.button>
              <button
                onClick={() => router.back()}
                className="px-6 py-3 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 transition-all inline-flex items-center gap-2"
              >
                <RotateCcw className="h-5 w-5" />
                Retake Photo
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
