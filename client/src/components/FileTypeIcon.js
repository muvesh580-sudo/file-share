export function getFileTypeIcon(type) {
  if (!type) return null;
  if (type.startsWith("image/")) return "🖼️";
  if (type.startsWith("video/")) return "🎬";
  if (type.startsWith("audio/")) return "🎵";
  if (type === "application/pdf") return "📄";
  if (type.includes("zip") || type.includes("rar")) return "🗜️";
  if (type.startsWith("text/")) return "📄";
  return "📁";
}
