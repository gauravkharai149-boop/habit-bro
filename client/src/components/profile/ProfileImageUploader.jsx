import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";

const MAX_SIZE = 2 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function ProfileImageUploader({ user, onUpload, onRemove, hasCustomImage }) {
  const fileRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (event) => {
    const nextFile = event.target.files?.[0];
    if (!nextFile) return;

    if (!allowedTypes.has(nextFile.type)) {
      setError("Only JPG, PNG, and WEBP files are allowed.");
      setPreviewUrl("");
      return;
    }

    if (nextFile.size > MAX_SIZE) {
      setError("Image must be 2MB or smaller.");
      setPreviewUrl("");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setError("");
    const nextPreviewUrl = URL.createObjectURL(nextFile);
    setPreviewUrl(nextPreviewUrl);

    void (async () => {
      setSubmitting(true);
      try {
        await onUpload(nextFile);
        URL.revokeObjectURL(nextPreviewUrl);
        setPreviewUrl("");
        if (fileRef.current) {
          fileRef.current.value = "";
        }
      } catch (uploadError) {
        setError(uploadError.message || "Failed to upload image.");
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const handleRemove = async () => {
    setSubmitting(true);
    setError("");
    try {
      await onRemove();
    } catch (removeError) {
      setError(removeError.message || "Failed to remove image.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        className="mx-auto block rounded-full focus:outline-none focus:ring-2 focus:ring-orange-400"
        onClick={() => fileRef.current?.click()}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="Profile preview" className="h-16 w-16 rounded-full border border-gray-300 object-cover md:h-20 md:w-20" />
        ) : (
          <Avatar user={user} size={64} />
        )}
      </button>

      <input
        ref={fileRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-center text-[13px] text-slate-500">{submitting ? "Uploading..." : "Tap avatar to change image"}</p>

      <div className="grid gap-2 sm:grid-cols-1">
        <Button variant="ghost" onClick={handleRemove} disabled={submitting || !hasCustomImage} className="w-full">
          Remove Image
        </Button>
      </div>
      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
    </div>
  );
}
