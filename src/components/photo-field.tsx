"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/client-api";
import { noteLocalChange } from "../lib/live";
import { PHOTO_MAX_BYTES } from "../lib/model";
import { loadPhotoUrl } from "../lib/store";

export function PhotoField({
  postId,
  photoUpdatedAt,
  pending,
  actorName,
  alt,
  onPending,
  onChanged,
}: {
  postId: string | null;
  photoUpdatedAt: string;
  pending: File | null;
  actorName: string;
  alt: string;
  onPending: (file: File | null) => void;
  onChanged: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");
  const [remote, setRemote] = useState("");

  useEffect(() => {
    if (!pending) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(pending);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [pending]);

  useEffect(() => {
    let cancelled = false;
    if (!postId || !photoUpdatedAt) {
      setRemote("");
      return;
    }
    void loadPhotoUrl(postId).then((url) => {
      if (!cancelled) setRemote(url);
    });
    return () => {
      cancelled = true;
    };
  }, [postId, photoUpdatedAt]);

  const shown = preview || remote;

  function requireName(): string | null {
    const name = actorName.trim();
    if (name) return name;
    window.dispatchEvent(new Event("lph-edit-name"));
    setMessage("Add your name first.");
    return null;
  }

  function reject(file: File): string | null {
    if (file.size > PHOTO_MAX_BYTES) return "Use a photo under 5 MB.";
    const named = /\.(jpe?g|png|webp)$/i.test(file.name);
    const typed = file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp" || file.type === "";
    if (!named && !typed) return "Use a JPG, PNG, or WebP photo.";
    return null;
  }

  async function upload(file: File) {
    const problem = reject(file);
    if (problem) {
      setMessage(problem);
      return;
    }
    setMessage("");
    if (!postId) {
      onPending(file);
      return;
    }
    const name = requireName();
    if (!name) return;
    setBusy(true);
    onPending(file);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("actorName", name);
      const response = await apiFetch(`/api/posts/${encodeURIComponent(postId)}/photo`, { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not upload that photo.");
      noteLocalChange();
      onPending(null);
      onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload that photo.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setMessage("");
    if (pending) onPending(null);
    if (!postId || !photoUpdatedAt) return;
    const name = requireName();
    if (!name) return;
    setBusy(true);
    try {
      const response = await apiFetch(`/api/posts/${encodeURIComponent(postId)}/photo`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ actorName: name }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not remove that photo.");
      noteLocalChange();
      onPending(null);
      onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove that photo.");
    } finally {
      setBusy(false);
    }
  }

  function take(file: File | undefined) {
    if (file) void upload(file);
  }

  return (
    <div
      className={drag ? "photo-drop over" : "photo-drop"}
      onDragOver={(event) => {
        event.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDrag(false);
        take(event.dataTransfer.files?.[0]);
      }}
    >
      {shown ? (
        <div className="photo-frame">
          <img src={shown} alt={alt} />
          <div className="head-actions">
            <button type="button" className="btn" disabled={busy} onClick={() => input.current?.click()}>
              Replace
            </button>
            <button type="button" className="btn quiet" disabled={busy} onClick={() => void remove()}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="photo-empty" onClick={() => input.current?.click()}>
          Drop a product photo here, or choose a file
          <small>JPG, PNG, or WebP, up to 5 MB</small>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        hidden
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {busy ? <p className="quiet">Saving the photo…</p> : null}
      {message ? <p className="form-error">{message}</p> : null}
    </div>
  );
}
