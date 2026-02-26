import { useMemo, useState } from "react";
import { getAvatarColor, getAvatarInitials, getAvatarSource } from "../../lib/avatar";

export default function Avatar({ user, size = 40, className = "" }) {
  const [imageError, setImageError] = useState(false);
  const source = imageError ? "" : getAvatarSource(user);
  const initials = useMemo(() => getAvatarInitials(user), [user]);
  const backgroundColor = useMemo(() => getAvatarColor(user), [user]);

  if (source) {
    return (
      <img
        src={source}
        alt={user?.name || "Avatar"}
        width={size}
        height={size}
        className={`rounded-full border border-white/70 object-cover ${className}`}
        style={{ width: size, height: size }}
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <div
      className={`grid rounded-full border border-white/70 font-semibold text-white ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor,
        fontSize: Math.max(12, Math.floor(size * 0.42)),
        placeItems: "center"
      }}
      aria-label="Avatar fallback"
    >
      {initials || "?"}
    </div>
  );
}
