const softColors = ["#8b5cf6", "#0ea5e9", "#f97316", "#10b981", "#ef4444", "#6366f1", "#14b8a6", "#f59e0b"];

const getApiOrigin = () => {
  const raw = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:5000";
  }
};

export const resolveAvatarUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }

  const origin = getApiOrigin();
  const normalized = url.startsWith("/") ? url : `/${url}`;
  return `${origin}${normalized}`;
};

export const getAvatarInitials = (user) => {
  const name = String(user?.name || "").trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
  }

  const email = String(user?.email || "").trim();
  if (email.includes("@")) {
    const prefix = email.split("@")[0].trim();
    if (prefix) {
      return prefix[0].toUpperCase();
    }
  }

  return "";
};

export const getAvatarSource = (user) => {
  if (user?.profileImage) return resolveAvatarUrl(user.profileImage);
  if (user?.googleImage) return resolveAvatarUrl(user.googleImage);
  return "";
};

export const getAvatarColor = (user) => {
  const seed = String(user?.email || user?.name || "habit-buddy-avatar");
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return softColors[Math.abs(hash) % softColors.length];
};
