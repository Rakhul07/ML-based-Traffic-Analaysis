import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import {
  FileImage,
  FileVideo2,
  Loader2,
  ScanSearch,
  UploadCloud,
} from "lucide-react";
import { uploadMedia } from "../services/api";

const ACCEPTED = { "image/jpeg": [], "image/png": [], "video/mp4": [] };

export default function Upload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const onDrop = useCallback((accepted) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setError(null);
    if (f.type.startsWith("image/")) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
  });

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await uploadMedia(file, setProgress);
      navigate(`/results/${data.id}`);
    } catch (e) {
      setError(e.response?.data?.detail || "Analysis failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <section className="template-panel p-5 lg:p-6">
        <div>
          <div className="flex items-center gap-2 text-violet-600">
            <ScanSearch size={16} />
            <p className="text-xs uppercase tracking-[0.17em]">Analysis</p>
          </div>
          <p className="template-title mt-2">Analyze Traffic Media</p>
          <p className="template-subtitle mt-1">
            Upload an image or video to run vehicle detection and violation analysis.
          </p>
        </div>
      </section>

      <section
        {...getRootProps()}
        className={`template-panel p-10 text-center cursor-pointer transition-colors border-2 border-dashed ${
          isDragActive
            ? "border-violet-400 bg-violet-50"
            : "border-violet-200/80 hover:border-violet-300 hover:bg-[#faf8ff]"
        }`}
      >
        <input {...getInputProps()} />
        <div className="mx-auto h-14 w-14 rounded-[4px] border border-violet-200 bg-violet-100 grid place-items-center">
          <UploadCloud size={28} className="text-violet-600" />
        </div>
        <p className="text-[#1d1932] mt-4 font-semibold">
          {isDragActive ? "Drop it here..." : "Drag and drop or click to select"}
        </p>
        <p className="text-xs text-[#7d7992] mt-1">Supports JPG, PNG, MP4 | Max 100MB</p>
      </section>

      {file && (
        <section className="template-panel p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            {file.type.startsWith("video") ? <FileVideo2 size={16} /> : <FileImage size={16} />}
            <span className="font-medium">{file.name}</span>
            <span className="text-slate-500 ml-auto">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
          </div>
          {preview ? (
            <img src={preview} alt="preview" className="rounded-[4px] max-h-72 w-full object-contain bg-[#f5f3ff]" />
          ) : (
            <video src={URL.createObjectURL(file)} controls className="rounded-[4px] max-h-72 w-full bg-[#f5f3ff]" />
          )}
        </section>
      )}

      {error && (
        <div className="rounded-[4px] border border-fuchsia-200 bg-fuchsia-50 px-4 py-3 text-sm text-fuchsia-800">
          {error}
        </div>
      )}

      {loading && progress > 0 && progress < 100 && (
        <div className="template-panel p-2.5">
          <div className="h-2.5 rounded-[4px] bg-[#efeafe]">
            <div
              className="h-2.5 rounded-[4px] bg-gradient-to-r from-violet-500 to-purple-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <button
        onClick={handleAnalyze}
        disabled={!file || loading}
        className="w-full py-3.5 rounded-[4px] bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold flex items-center justify-center gap-2 transition-colors"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            {progress < 100 ? `Uploading ${progress}%...` : "Analyzing..."}
          </>
        ) : (
          <>
            <ScanSearch size={18} />
            Run AI Analysis
          </>
        )}
      </button>
    </div>
  );
}
