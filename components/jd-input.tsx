"use client";

import { useState, useRef } from "react";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface JDInputProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
}

export function JDInput({ onAnalyze, isLoading }: JDInputProps) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const code = localStorage.getItem("dc_access_code") ?? "";
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "X-Site-Passcode": code },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setUploadError(data.error || "Failed to process PDF");
        return;
      }

      setText(data.text);
      setFileName(file.name);
    } catch {
      setUploadError("Failed to upload file. Please paste the text instead.");
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onAnalyze(text.trim());
    }
  };

  const clearFile = () => {
    setFileName(null);
    setText("");
    setUploadError(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fileName && (
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          <FileText size={16} className="shrink-0" />
          <span className="flex-1 truncate">{fileName}</span>
          <button
            type="button"
            onClick={clearFile}
            className="shrink-0 hover:text-blue-900"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste a job description here... (or upload a PDF below)"
        className="w-full h-48 px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white placeholder-gray-400"
        maxLength={150000}
        disabled={isLoading}
      />

      {uploadError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {uploadError}
        </p>
      )}

      <div className="flex gap-3">
        <label
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border cursor-pointer transition-colors",
            isUploading || isLoading
              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
          )}
        >
          {isUploading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Upload size={16} />
          )}
          {isUploading ? "Processing..." : "Upload PDF"}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileUpload}
            disabled={isUploading || isLoading}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={!text.trim() || isLoading}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl transition-all",
            !text.trim() || isLoading
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Analyzing...
            </>
          ) : (
            "Analyze Fit →"
          )}
        </button>
      </div>
    </form>
  );
}
