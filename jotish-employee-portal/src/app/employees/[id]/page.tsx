"use client";

import React, { useRef, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEmployee } from "@/context/EmployeeContext";
import { getInitials, stringToColor } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Camera,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Hash,
  User,
  X,
} from "lucide-react";

export default function EmployeeDetailPage() {
  const { selectedEmployee, setCapturedPhoto } = useEmployee();
  const router = useRouter();
  const params = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, cameraActive]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  if (!selectedEmployee) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-500 mb-4">
              No employee selected. Please select from the list.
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

  const emp = selectedEmployee;

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      setStream(mediaStream);
      setCameraActive(true);
    } catch (err) {
      alert("Could not access camera. Please allow camera permissions.");
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
    setVideoReady(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL("image/png");
        setCapturedPhoto(dataUrl);
        stopCamera();
        router.push(`/employees/${params.id}/photo`);
      }
    }
  };

  const details = [
    { label: "Full Name", value: emp.name, icon: User },
    { label: "Position", value: emp.position, icon: Briefcase },
    { label: "City", value: emp.city, icon: MapPin },
    { label: "Employee ID", value: `#${emp.employeeId}`, icon: Hash },
    { label: "Start Date", value: emp.startDate, icon: Calendar },
    { label: "Salary", value: emp.salary, icon: DollarSign },
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => router.push("/employees")}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-8 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Directory
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-8 shadow-sm"
          >
            <div
              className="h-32 relative"
              style={{
                background: `linear-gradient(135deg, ${stringToColor(emp.name)}66, ${stringToColor(emp.position)}66)`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/30"></div>
            </div>

            <div className="px-8 pb-8 -mt-12 relative">
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-2xl font-bold text-white border-4 border-white shadow-lg"
                  style={{ backgroundColor: stringToColor(emp.name) }}
                >
                  {getInitials(emp.name)}
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-slate-800">{emp.name}</h1>
                  <p className="text-slate-500 mt-1">{emp.position}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {emp.city}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <Hash className="h-3.5 w-3.5" />
                      {emp.employeeId}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-500">Annual Salary</div>
                  <div className="text-2xl font-bold text-emerald-600">
                    {emp.salary}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {details.map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.4 }}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-indigo-50">
                    <Icon className="h-4 w-4 text-indigo-500" />
                  </div>
                  <span className="text-sm text-slate-500">{label}</span>
                </div>
                <div className="text-lg font-semibold text-slate-800">{value}</div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Camera className="h-5 w-5 text-indigo-500" />
              Photo Capture
            </h2>

            {!cameraActive ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-50 rounded-2xl mb-4">
                  <Camera className="h-10 w-10 text-slate-300" />
                </div>
                <p className="text-slate-500 mb-6">
                  Capture an employee photo using your webcam
                </p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startCamera}
                  className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-200 transition-all inline-flex items-center gap-2"
                >
                  <Camera className="h-5 w-5" />
                  Open Camera
                </motion.button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-xl overflow-hidden bg-slate-900 max-w-lg mx-auto shadow-xl">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    onLoadedMetadata={() => setVideoReady(true)}
                    className="w-full rounded-xl"
                  />
                  <div className="absolute inset-0 border-2 border-indigo-400/40 rounded-xl pointer-events-none">
                    <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-indigo-400 rounded-tl-lg"></div>
                    <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-indigo-400 rounded-tr-lg"></div>
                    <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-indigo-400 rounded-bl-lg"></div>
                    <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-indigo-400 rounded-br-lg"></div>
                  </div>
                </div>
                <div className="flex justify-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={capturePhoto}
                    disabled={!videoReady}
                    className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-200 transition-all inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Camera className="h-5 w-5" />
                    {videoReady ? "Capture Photo" : "Loading Camera..."}
                  </motion.button>
                  <button
                    onClick={stopCamera}
                    className="px-6 py-3 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 transition-all inline-flex items-center gap-2"
                  >
                    <X className="h-5 w-5" />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </motion.div>

          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </ProtectedRoute>
  );
}
