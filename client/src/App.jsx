import React, { useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  X,
  Image as ImageIcon,
  Activity,
  Loader2,
  Database,
  Clock,
  Droplet,
  BarChart3,
  Target,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [showMetrics, setShowMetrics] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResults(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResults(null);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl("");
    setResults(null);
    setMetrics(null);
    setShowMetrics(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const analyzeImage = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/detect",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      setResults(response.data.results);
      setMetrics(response.data.metrics);
      setActiveTab(0);
      setShowMetrics(false);
    } catch (error) {
      console.error("Error analyzing image:", error);
      alert(
        "Failed to analyze image. Ensure the server is running on http://127.0.0.1:8000 and CORS is enabled.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 relative overflow-hidden font-sans pb-20">
      {/* Background Gradients */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

      <main className="max-w-6xl mx-auto px-4 py-12 relative z-10 flex flex-col items-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center p-3 mb-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 ring-1 ring-indigo-500/10">
            <Activity className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-indigo-300">
            Blood Cell Detection
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Upload a microscopic blood smear image to automatically detect and
            count RBC, WBC, and Platelets using state-of-the-art YOLOv8 models.
          </p>
        </motion.div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl"
        >
          {!file ? (
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800/50 transition-all duration-300 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer group"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-indigo-500/20">
                <Upload className="w-8 h-8 text-slate-400 group-hover:text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-indigo-300 transition-colors">
                Choose an image
              </h3>
              <p className="text-slate-500 text-sm">or drag and drop it here</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="relative w-full max-h-[400px] rounded-2xl overflow-hidden mb-6 group border border-slate-700">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-full object-contain bg-slate-950"
                />
                <button
                  onClick={clearFile}
                  className="absolute top-4 right-4 p-2 bg-slate-900/80 hover:bg-red-500/80 text-white rounded-full backdrop-blur-md transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between w-full flex-wrap gap-4">
                <div className="flex items-center text-slate-300 bg-slate-800 px-4 py-2 rounded-lg max-w-full">
                  <ImageIcon className="w-4 h-4 mr-2 shrink-0" />
                  <span className="text-sm truncate max-w-[150px] sm:max-w-[200px]">
                    {file.name}
                  </span>
                </div>
                <button
                  onClick={analyzeImage}
                  disabled={loading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Activity className="w-5 h-5 mr-2" />
                      Analyze Image
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Results Section */}
        <AnimatePresence>
          {results && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full mt-16"
            >
              {/* View Toggle Buttons */}
              <div className="flex gap-3 mb-8 justify-center">
                <button
                  onClick={() => setShowMetrics(false)}
                  className={cn(
                    "flex items-center px-6 py-3 rounded-xl font-medium transition-all duration-300 border",
                    !showMetrics
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "bg-slate-900/40 border-slate-800 text-slate-400 hover:bg-slate-800",
                  )}
                >
                  <Database className="w-4 h-4 mr-2" />
                  Detection Results
                </button>
                <button
                  onClick={() => setShowMetrics(true)}
                  className={cn(
                    "flex items-center px-6 py-3 rounded-xl font-medium transition-all duration-300 border",
                    showMetrics
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "bg-slate-900/40 border-slate-800 text-slate-400 hover:bg-slate-800",
                  )}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Model Metrics
                </button>
              </div>

              {!showMetrics ? (
                // Detection Results View
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Sidebar Tabs */}
                  <div className="w-full md:w-64 flex flex-col gap-3">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center">
                      <Database className="w-4 h-4 mr-2" />
                      Models
                    </h3>
                    {results.map((res, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveTab(idx)}
                        className={cn(
                          "flex flex-col text-left px-5 py-4 rounded-2xl border transition-all duration-300 relative overflow-hidden",
                          activeTab === idx
                            ? "bg-indigo-500/10 border-indigo-500/30 ring-1 ring-indigo-500/20"
                            : "bg-slate-900/40 border-slate-800 hover:bg-slate-800 hover:border-slate-700",
                        )}
                      >
                        {activeTab === idx && (
                          <motion.div
                            layoutId="activeTabIndicator"
                            className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"
                          />
                        )}
                        <span
                          className={cn(
                            "font-semibold text-lg",
                            activeTab === idx
                              ? "text-indigo-300"
                              : "text-slate-300",
                          )}
                        >
                          {res.model.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-500 mt-1 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {Number(res.inference_time_seconds).toFixed(3)}s
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Active Result View */}
                  <div className="flex-1 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 relative">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
                        <h2 className="text-2xl font-bold text-white flex items-center">
                          <span className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-lg text-sm mr-3 border border-indigo-500/20">
                            Model
                          </span>
                          {results[activeTab].model.toUpperCase()} Results
                        </h2>
                        <div className="flex items-center text-slate-400 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 shadow-sm">
                          <Clock className="w-4 h-4 mr-2 text-emerald-400" />
                          <span className="text-sm font-mono">
                            {Number(
                              results[activeTab].inference_time_seconds,
                            ).toFixed(4)}
                            s
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                        {[
                          {
                            label: "RBC",
                            count: results[activeTab].counts.RBC,
                            color: "text-red-400",
                            bg: "bg-red-500/10",
                            border: "border-red-500/20",
                          },
                          {
                            label: "WBC",
                            count: results[activeTab].counts.WBC,
                            color: "text-purple-400",
                            bg: "bg-purple-500/10",
                            border: "border-purple-500/20",
                          },
                          {
                            label: "Platelets",
                            count: results[activeTab].counts.Platelets,
                            color: "text-yellow-400",
                            bg: "bg-yellow-500/10",
                            border: "border-yellow-500/20",
                          },
                        ].map((item, i) => (
                          <div
                            key={i}
                            className={cn(
                              "flex flex-col items-center justify-center p-6 rounded-2xl border backdrop-blur-sm",
                              item.bg,
                              item.border,
                            )}
                          >
                            <Droplet
                              className={cn("w-6 h-6 mb-2", item.color)}
                            />
                            <span
                              className={cn(
                                "text-3xl font-bold font-mono",
                                item.color,
                              )}
                            >
                              {item.count}
                            </span>
                            <span className="text-slate-400 text-sm mt-1 uppercase tracking-wider">
                              {item.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-2 shadow-2xl">
                        <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur text-xs font-mono px-3 py-1 rounded-full border border-slate-700 text-slate-300 shadow-xl">
                          Annotated Output
                        </div>
                        <img
                          src={results[activeTab].image_url}
                          alt="Annotated"
                          className="w-full h-auto rounded-xl"
                        />
                      </div>
                    </motion.div>
                  </div>
                </div>
              ) : (
                // Metrics Comparison View
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  {/* Metrics Overview Cards */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Precision Comparison */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8">
                      <div className="flex items-center mb-6">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center mr-3">
                          <Target className="w-5 h-5 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          Precision
                        </h3>
                      </div>
                      <div className="space-y-4">
                        {metrics.map((m, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm font-medium text-slate-300">
                                {m.model.toUpperCase()}
                              </span>
                              <span className="text-sm font-bold text-blue-400">
                                {(m.precision * 100).toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-800 rounded-full h-2.5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${m.precision * 100}%` }}
                                transition={{ duration: 0.8, delay: idx * 0.1 }}
                                className="bg-gradient-to-r from-blue-600 to-blue-400 h-2.5 rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recall Comparison */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8">
                      <div className="flex items-center mb-6">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center mr-3">
                          <Activity className="w-5 h-5 text-emerald-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white">Recall</h3>
                      </div>
                      <div className="space-y-4">
                        {metrics.map((m, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm font-medium text-slate-300">
                                {m.model.toUpperCase()}
                              </span>
                              <span className="text-sm font-bold text-emerald-400">
                                {(m.recall * 100).toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-800 rounded-full h-2.5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${m.recall * 100}%` }}
                                transition={{ duration: 0.8, delay: idx * 0.1 }}
                                className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-2.5 rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* mAP50 Comparison */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8">
                      <div className="flex items-center mb-6">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center mr-3">
                          <BarChart3 className="w-5 h-5 text-purple-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white">mAP50</h3>
                      </div>
                      <div className="space-y-4">
                        {metrics.map((m, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm font-medium text-slate-300">
                                {m.model.toUpperCase()}
                              </span>
                              <span className="text-sm font-bold text-purple-400">
                                {(m.mAP50 * 100).toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-800 rounded-full h-2.5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${m.mAP50 * 100}%` }}
                                transition={{ duration: 0.8, delay: idx * 0.1 }}
                                className="bg-gradient-to-r from-purple-600 to-purple-400 h-2.5 rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* F1-Score Comparison */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8">
                      <div className="flex items-center mb-6">
                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center mr-3">
                          <Activity className="w-5 h-5 text-orange-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          F1-Score
                        </h3>
                      </div>
                      <div className="space-y-4">
                        {metrics.map((m, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm font-medium text-slate-300">
                                {m.model.toUpperCase()}
                              </span>
                              <span className="text-sm font-bold text-orange-400">
                                {(m.f1_score * 100).toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-800 rounded-full h-2.5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${m.f1_score * 100}%` }}
                                transition={{ duration: 0.8, delay: idx * 0.1 }}
                                className="bg-gradient-to-r from-orange-600 to-orange-400 h-2.5 rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Detailed Metrics Table */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 overflow-x-auto">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                      <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center mr-3">
                        <BarChart3 className="w-5 h-5 text-indigo-400" />
                      </div>
                      Detailed Performance Metrics
                    </h3>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-700">
                          <th className="text-left py-4 px-4 text-slate-400 font-semibold">
                            Model
                          </th>
                          <th className="text-right py-4 px-4 text-slate-400 font-semibold">
                            Precision
                          </th>
                          <th className="text-right py-4 px-4 text-slate-400 font-semibold">
                            Recall
                          </th>
                          <th className="text-right py-4 px-4 text-slate-400 font-semibold">
                            mAP50
                          </th>
                          <th className="text-right py-4 px-4 text-slate-400 font-semibold">
                            mAP50-95
                          </th>
                          <th className="text-right py-4 px-4 text-slate-400 font-semibold">
                            F1-Score
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {metrics.map((m, idx) => (
                          <motion.tr
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <span className="font-bold text-indigo-300">
                                {m.model.toUpperCase()}
                              </span>
                            </td>
                            <td className="text-right py-4 px-4 text-blue-400">
                              {(m.precision * 100).toFixed(2)}%
                            </td>
                            <td className="text-right py-4 px-4 text-emerald-400">
                              {(m.recall * 100).toFixed(2)}%
                            </td>
                            <td className="text-right py-4 px-4 text-purple-400">
                              {(m.mAP50 * 100).toFixed(2)}%
                            </td>
                            <td className="text-right py-4 px-4 text-cyan-400">
                              {(m.mAP50_95 * 100).toFixed(2)}%
                            </td>
                            <td className="text-right py-4 px-4 text-orange-400">
                              {(m.f1_score * 100).toFixed(2)}%
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Model Ranking */}
                  {/* <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8">
                    <h3 className="text-xl font-bold text-white mb-6">
                      Overall Model Ranking
                    </h3>
                    <div className="space-y-3">
                      {[...metrics]
                        .sort((a, b) => b.f1_score - a.f1_score)
                        .map((m, idx) => (
                          <motion.div
                            key={m.model}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/50"
                          >
                            <div className="flex items-center gap-4">
                              <div
                                className={cn(
                                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-white",
                                  idx === 0
                                    ? "bg-gradient-to-br from-yellow-500 to-orange-500"
                                    : idx === 1
                                      ? "bg-gradient-to-br from-gray-400 to-gray-600"
                                      : "bg-gradient-to-br from-orange-600 to-red-600",
                                )}
                              >
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-200">
                                  {m.model.toUpperCase()}
                                </p>
                                <p className="text-xs text-slate-500">
                                  F1-Score: {(m.f1_score * 100).toFixed(2)}%
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-indigo-400">
                                {(m.f1_score * 100).toFixed(1)}%
                              </p>
                            </div>
                          </motion.div>
                        ))}
                    </div>
                  </div> */}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
