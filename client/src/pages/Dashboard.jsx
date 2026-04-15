

import React, { useState, useEffect } from "react";
import Logo from "../components/Logo";
import { getFileTypeIcon } from "../components/FileTypeIcon";

function formatSeconds(s) {
  if (!s) return "";
  if (s <= 0) return "Expired";
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s/60)}m ${s%60}s`;
  return `${Math.floor(s/3600)}h ${Math.floor((s%3600)/60)}m`;
}

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [expiresIn, setExpiresIn] = useState(3600);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location = "/login";
    fetchRecent();
  }, []);

  async function fetchRecent() {
    setLoading(true);
    try {
      const res = await fetch("/api/file/recent", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      if (res.ok) setRecent(data.files);
    } finally {
      setLoading(false);
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");
    setLink("");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("expiresIn", expiresIn);
    const res = await fetch("/api/file/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      body: formData,
    });
    const data = await res.json();
    if (res.ok) {
      setLink(window.location.origin + data.url);
      fetchRecent();
    } else {
      setError(data.message);
    }
  };

  function handlePreview(f) {
    setPreview({
      url: window.location.origin + "/api/file/" + f.id,
      type: f.mimetype || "",
      name: f.originalname
    });
  }

  function closePreview() {
    setPreview(null);
  }

  return (
    <div className={
      `min-h-screen flex flex-col transition-colors duration-300 ` +
      (dark ? "bg-gradient-to-br from-gray-950 to-gray-900" : "bg-gradient-to-br from-blue-100 to-blue-50")
    }>
      <header className={
        `w-full flex items-center justify-between px-6 py-4 shadow-md ` +
        (dark ? "bg-gray-900/95 text-gray-100 border-b border-gray-800" : "bg-white/95 text-gray-900 border-b border-blue-100")
      }>
        <Logo />
        <div className="flex gap-2 items-center">
          <button
            className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-medium transition"
            onClick={() => setDark(d => !d)}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >{dark ? "🌙" : "☀️"}</button>
          <button
            className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-medium transition"
            onClick={() => { localStorage.removeItem("token"); window.location = "/login"; }}
          >Logout</button>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center py-8 px-2 w-full">
        <div className={
          `w-full max-w-5xl rounded-2xl shadow-xl p-8 flex flex-col md:flex-row gap-8 ` +
          (dark ? "bg-gray-900/90 text-gray-100" : "bg-white/90 text-gray-900")
        }>
          <section className="flex-1 flex flex-col gap-6 justify-center">
            <h2 className="text-2xl font-bold mb-2 text-blue-700 dark:text-blue-300">Upload File</h2>
            <form onSubmit={handleUpload} className="flex flex-col gap-4">
              <input type="file" onChange={e => setFile(e.target.files[0])} className="border rounded-lg px-3 py-2 dark:bg-gray-800 text-white dark:border-gray-700" required />
              <input
                type="number"
                min="60"
                step="60"
                value={expiresIn}
                onChange={e => setExpiresIn(e.target.value)}
                className="border rounded-lg px-3 py-2 dark:bg-gray-800 text-white dark:border-gray-700"
                placeholder="Expiry (s)"
              />
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold shadow transition">Upload</button>
            </form>
            {error && <div className="text-red-500 text-center">{error}</div>}
            {link && (
              <div className="bg-blue-50 dark:bg-gray-800 border border-blue-200 dark:border-gray-700 rounded-lg p-4 flex flex-col items-center gap-2 mt-2">
                <div className="font-semibold text-blue-700 dark:text-blue-300">Shareable Link:</div>
                <a href={link} className="text-blue-600 dark:text-blue-400 break-all underline" target="_blank" rel="noopener noreferrer">{link}</a>
                <button
                  className="mt-2 px-3 py-1 bg-blue-100 dark:bg-gray-700 hover:bg-blue-200 dark:hover:bg-gray-600 text-blue-700 dark:text-blue-300 rounded"
                  onClick={() => {navigator.clipboard.writeText(link)}}
                >Copy Link</button>
              </div>
            )}
          </section>
          <section className="flex-1 flex flex-col gap-4">
            <h2 className="text-2xl font-bold mb-2 text-blue-700 dark:text-blue-300">Recent Uploads</h2>
            <div className="overflow-x-auto rounded-xl border border-blue-100 dark:border-gray-800 bg-white dark:bg-gray-900/80">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-blue-100 dark:bg-gray-800 text-blue-700 dark:text-gray-200">
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">File</th>
                    <th className="px-3 py-2 text-left">Expires In</th>
                    <th className="px-3 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} className="text-center py-4">Loading...</td></tr>
                  ) : recent.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-4 text-gray-400">No uploads yet</td></tr>
                  ) : recent.map(f => (
                    <tr key={f.id} className="border-b last:border-b-0 dark:border-gray-700">
                      <td className="px-3 py-2 text-xl text-white">{getFileTypeIcon(f.mimetype)}</td>
                      <td className="px-3 py-2 text-white">{f.originalname}</td>
                      <td className="px-3 py-2 text-white">{formatSeconds(Math.floor((new Date(f.expiresAt) - Date.now())/1000))}</td>
                      <td className="px-3 py-2 text-white flex gap-2">
                        <a href={window.location.origin + "/api/file/" + f.id} className="text-blue-600 dark:text-blue-400 underline" target="_blank" rel="noopener noreferrer">Open</a>
                        <button className="text-green-600 dark:text-green-400 underline" onClick={() => handlePreview(f)}>Preview</button>
                        <button className="text-gray-600 dark:text-gray-300 underline" onClick={() => {navigator.clipboard.writeText(window.location.origin + "/api/file/" + f.id)}}>Copy Link</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        {error && <div className="text-red-500 text-center">{error}</div>}
        {link && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col items-center gap-2">
            <div className="font-semibold text-blue-700">Shareable Link:</div>
            <a href={link} className="text-blue-600 break-all underline" target="_blank" rel="noopener noreferrer">{link}</a>
            <button
              className="mt-2 px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded"
              onClick={() => {navigator.clipboard.writeText(link)}}
            >Copy Link</button>
          </div>
        )}
        <div>
          <h2 className="text-lg font-bold mb-2 text-gray-700 dark:text-gray-200">Recent Uploads</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-blue-100 dark:bg-gray-800 text-blue-700 dark:text-gray-200">
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">File</th>
                  <th className="px-3 py-2 text-left">Expires In</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="text-center py-4">Loading...</td></tr>
                ) : recent.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-4 text-gray-400">No uploads yet</td></tr>
                ) : recent.map(f => (
                  <tr key={f.id} className="border-b last:border-b-0 dark:border-gray-700">
                    <td className="px-3 py-2 text-xl">{getFileTypeIcon(f.mimetype)}</td>
                    <td className="px-3 py-2">{f.originalname}</td>
                    <td className="px-3 py-2">{formatSeconds(Math.floor((new Date(f.expiresAt) - Date.now())/1000))}</td>
                    <td className="px-3 py-2 flex gap-2">
                      <a href={window.location.origin + "/api/file/" + f.id} className="text-blue-600 dark:text-blue-400 underline" target="_blank" rel="noopener noreferrer">Open</a>
                      <button className="text-green-600 dark:text-green-400 underline" onClick={() => handlePreview(f)}>Preview</button>
                      <button className="text-gray-600 dark:text-gray-300 underline" onClick={() => {navigator.clipboard.writeText(window.location.origin + "/api/file/" + f.id)}}>Copy Link</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      {preview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl p-6 max-w-lg w-full relative">
            <button className="absolute top-2 right-2 text-2xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" onClick={closePreview}>&times;</button>
            <div className="mb-4 font-bold text-lg text-blue-700 dark:text-blue-300">Preview: {preview.name}</div>
            {preview.type.startsWith("image/") ? (
              <img src={preview.url} alt={preview.name} className="max-h-80 mx-auto rounded" />
            ) : preview.type.startsWith("video/") ? (
              <video src={preview.url} controls className="max-h-80 mx-auto rounded" />
            ) : preview.type.startsWith("audio/") ? (
              <audio src={preview.url} controls className="w-full" />
            ) : preview.type === "application/pdf" ? (
              <iframe src={preview.url} title={preview.name} className="w-full h-80 rounded" />
            ) : (
              <div className="text-gray-500 dark:text-gray-300">No preview available for this file type.</div>
            )}
          </div>
        </div>
      )}
      </main>

    </div>
  );
}
