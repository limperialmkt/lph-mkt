"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/client-api";
import { galleryImages } from "../lib/drive";
import { noteLocalChange } from "../lib/live";
import { PHOTO_MAX_BYTES } from "../lib/model";
import { listPostPhotos } from "../lib/store";

type PhotoItem = { id: string; url: string; kind: "upload" | "link" };

export function PhotoField({
  postId,
  photoUpdatedAt,
  imageLinks,
  pending,
  actorName,
  alt,
  onPending,
  onChanged,
  onLinks,
}: {
  postId: string | null;
  photoUpdatedAt: string;
  imageLinks: string;
  pending: File[];
  actorName: string;
  alt: string;
  onPending: (files: File[]) => void;
  onChanged: () => void;
  onLinks: (links: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const replaceFor = useRef<string>("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [uploads, setUploads] = useState<PhotoItem[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [linkDraft, setLinkDraft] = useState("");

  useEffect(() => {
    const urls = pending.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [pending]);

  useEffect(() => {
    let cancelled = false;
    if (!postId || !photoUpdatedAt) {
      setUploads([]);
      return;
    }
    void listPostPhotos(postId).then((photos) => {
      if (!cancelled) setUploads(photos.map((photo) => ({ ...photo, kind: "upload" as const })));
    });
    return () => {
      cancelled = true;
    };
  }, [postId, photoUpdatedAt]);

  const links = galleryImages(imageLinks);
  const items: PhotoItem[] = [
    ...uploads,
    ...previews.map((url, index) => ({ id: `pending-${index}`, url, kind: "upload" as const })),
    ...links.map((image) => ({ id: image.id, url: image.thumb, kind: "link" as const })),
  ];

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

  async function upload(files: File[], replaceId = "") {
    const chosen = files.filter(Boolean);
    for (const file of chosen) {
      const problem = reject(file);
      if (problem) {
        setMessage(problem);
        return;
      }
    }
    setMessage("");
    if (!postId) {
      onPending(replaceId ? chosen.slice(0, 1) : [...pending, ...chosen]);
      return;
    }
    const name = requireName();
    if (!name) return;
    setBusy(true);
    try {
      const form = new FormData();
      for (const file of chosen) form.append("file", file);
      form.set("actorName", name);
      if (replaceId) form.set("replaceId", replaceId);
      const response = await apiFetch(`/api/posts/${encodeURIComponent(postId)}/photo`, { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not upload that photo.");
      noteLocalChange();
      onPending([]);
      onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload that photo.");
    } finally {
      setBusy(false);
    }
  }

  async function removeUpload(photoId: string) {
    if (photoId.startsWith("pending-")) {
      const index = Number(photoId.slice(8));
      onPending(pending.filter((_, item) => item !== index));
      return;
    }
    if (!postId) return;
    const name = requireName();
    if (!name) return;
    setBusy(true);
    try {
      const response = await apiFetch(`/api/posts/${encodeURIComponent(postId)}/photo`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ actorName: name, photoId }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not remove that photo.");
      noteLocalChange();
      onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove that photo.");
    } finally {
      setBusy(false);
    }
  }

  function removeLink(id: string) {
    const next = imageLinks
      .split(/\n+/)
      .map((line) => line.trim())
      .filter((line) => line && !line.includes(id) && line !== id);
    onLinks(next.join("\n"));
  }

  function addLink() {
    const value = linkDraft.trim();
    if (!value) return;
    const lines = imageLinks.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (!lines.includes(value)) onLinks([...lines, value].join("\n"));
    setLinkDraft("");
  }

  return (
    <section className="photos-block">
      <div className="section-head">
        <h3>Photos</h3>
        <small>{items.length} photo{items.length === 1 ? "" : "s"} · use Replace to swap a photo</small>
      </div>
      <div className="photo-grid">
        {items.map((item) => (
          <figure key={`${item.kind}-${item.id}`}>
            <img src={item.url} alt={alt} />
            <figcaption>
              <button
                type="button"
                className="btn quiet"
                disabled={busy}
                onClick={() => {
                  if (item.kind === "link") {
                    const next = window.prompt("Replace this photo link", item.id.startsWith("http") ? item.id : imageLinks.split("\n").find((line) => line.includes(item.id)) || "");
                    if (next == null) return;
                    const lines = imageLinks.split(/\n+/).map((line) => line.trim()).filter(Boolean);
                    onLinks(lines.map((line) => (line.includes(item.id) || line === item.id ? next.trim() : line)).filter(Boolean).join("\n"));
                    return;
                  }
                  replaceFor.current = item.id;
                  input.current?.click();
                }}
              >
                Replace
              </button>
              <button
                type="button"
                className="btn quiet"
                disabled={busy}
                onClick={() => (item.kind === "link" ? removeLink(item.id) : void removeUpload(item.id))}
              >
                Remove
              </button>
            </figcaption>
          </figure>
        ))}
        <button type="button" className="photo-add" onClick={() => { replaceFor.current = ""; input.current?.click(); }}>
          + Add photo
        </button>
      </div>
      <div className="photo-link-row">
        <input
          value={linkDraft}
          placeholder="Paste a Google Drive or image link"
          aria-label="Photo link"
          onChange={(event) => setLinkDraft(event.target.value)}
        />
        <button type="button" className="btn" onClick={addLink}>
          Add link
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          const replaceId = replaceFor.current;
          replaceFor.current = "";
          if (files.length) void upload(replaceId ? files.slice(0, 1) : files, replaceId);
          event.target.value = "";
        }}
      />
      {busy ? <p className="quiet">Saving photos…</p> : null}
      {message ? <p className="form-error">{message}</p> : null}
    </section>
  );
}
