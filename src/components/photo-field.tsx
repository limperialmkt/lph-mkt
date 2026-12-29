"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/client-api";
import { galleryImages } from "../lib/drive";
import { noteLocalChange } from "../lib/live";
import { PHOTO_MAX_BYTES } from "../lib/model";
import {
  normalizePhotoOrder,
  photoLinkKey,
  photoPendingKey,
  photoUploadKey,
  removeImageLink,
} from "../lib/photo-order";
import { listPostPhotos } from "../lib/store";

type PhotoItem = { id: string; url: string; kind: "upload" | "link" | "pending"; orderKey: string };

export function PhotoField({
  postId,
  photoUpdatedAt,
  photoOrder,
  imageLinks,
  pending,
  actorName,
  alt,
  onPending,
  onChanged,
  onLinks,
  onOrder,
}: {
  postId: string | null;
  photoUpdatedAt: string;
  photoOrder: string[];
  imageLinks: string;
  pending: File[];
  actorName: string;
  alt: string;
  onPending: (files: File[]) => void;
  onChanged: (change?: { imageLinks?: string; removedLinkId?: string }) => void;
  onLinks: (links: string) => void;
  onOrder: (order: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const replaceFor = useRef<{ kind: "upload" | "link" | "pending"; id: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [uploads, setUploads] = useState<{ id: string; url: string }[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [linkDraft, setLinkDraft] = useState("");
  const [dropTarget, setDropTarget] = useState("");
  const [localOrder, setLocalOrder] = useState<string[]>(photoOrder);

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
      if (!cancelled) setUploads(photos);
    });
    return () => {
      cancelled = true;
    };
  }, [postId, photoUpdatedAt]);

  useEffect(() => {
    setLocalOrder(photoOrder);
  }, [photoOrder, postId]);

  const links = galleryImages(imageLinks);
  const uploadIds = uploads.map((photo) => photo.id);
  const pendingKeys = previews.map((_, index) => photoPendingKey(index));
  const baseOrder = postId
    ? normalizePhotoOrder(localOrder.length ? localOrder : photoOrder, uploadIds, imageLinks)
    : [
        ...(localOrder.length ? localOrder : photoOrder).filter(
          (key) => pendingKeys.includes(key) || links.some((image) => photoLinkKey(image.id) === key),
        ),
        ...links.map((image) => photoLinkKey(image.id)).filter((key) => !(localOrder.length ? localOrder : photoOrder).includes(key)),
        ...pendingKeys.filter((key) => !(localOrder.length ? localOrder : photoOrder).includes(key)),
      ];

  const items: PhotoItem[] = [];
  for (const key of baseOrder) {
    if (key.startsWith("u:")) {
      const photo = uploads.find((item) => item.id === key.slice(2));
      if (photo) items.push({ id: photo.id, url: photo.url, kind: "upload", orderKey: key });
    } else if (key.startsWith("p:")) {
      const index = Number(key.slice(2));
      const url = previews[index];
      if (url) items.push({ id: `pending-${index}`, url, kind: "pending", orderKey: key });
    } else if (key.startsWith("l:")) {
      const image = links.find((item) => item.id === key.slice(2));
      if (image) items.push({ id: image.id, url: image.thumb, kind: "link", orderKey: key });
    }
  }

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

  function rememberOrder(next: string[]) {
    setLocalOrder(next);
    onOrder(next);
  }

  async function upload(files: File[], replace: { kind: "upload" | "link" | "pending"; id: string } | null = null) {
    const chosen = files.filter(Boolean);
    if (chosen.length === 0) {
      setMessage("Drop a JPG, PNG, or WebP photo.");
      return;
    }
    for (const file of chosen) {
      const problem = reject(file);
      if (problem) {
        setMessage(problem);
        return;
      }
    }
    setMessage("");
    if (!postId) {
      if (replace?.kind === "pending") {
        const index = Number(replace.id.slice(8));
        onPending(pending.map((file, item) => (item === index ? chosen[0] : file)));
        return;
      }
      if (replace?.kind === "link") {
        const nextPending = [...pending, chosen[0]];
        const nextLinks = removeImageLink(imageLinks, replace.id);
        const nextOrder = baseOrder.map((key) => (key === photoLinkKey(replace.id) ? photoPendingKey(pending.length) : key));
        onPending(nextPending);
        onLinks(nextLinks);
        rememberOrder(nextOrder);
        return;
      }
      const start = pending.length;
      onPending([...pending, ...chosen]);
      rememberOrder([...baseOrder, ...chosen.map((_, index) => photoPendingKey(start + index))]);
      return;
    }
    const name = requireName();
    if (!name) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", chosen[0]);
      if (!replace) {
        for (const file of chosen.slice(1)) form.append("file", file);
      }
      form.set("actorName", name);
      if (replace?.kind === "upload") form.set("replaceId", replace.id);
      if (replace?.kind === "link") form.set("replaceLink", replace.id);
      const response = await apiFetch(`/api/posts/${encodeURIComponent(postId)}/photo`, { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not upload that photo.");
      noteLocalChange();
      onPending([]);
      if (replace?.kind === "link") {
        const nextLinks = removeImageLink(imageLinks, replace.id);
        onLinks(nextLinks);
        onChanged({ imageLinks: nextLinks, removedLinkId: replace.id });
      } else {
        onChanged();
      }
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
      rememberOrder(
        baseOrder
          .filter((key) => key !== photoPendingKey(index))
          .map((key) => {
            if (!key.startsWith("p:")) return key;
            const current = Number(key.slice(2));
            return current > index ? photoPendingKey(current - 1) : key;
          }),
      );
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
    onLinks(removeImageLink(imageLinks, id));
    rememberOrder(baseOrder.filter((key) => key !== photoLinkKey(id)));
  }

  function addLink() {
    const value = linkDraft.trim();
    if (!value) return;
    const lines = imageLinks.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (!lines.includes(value)) {
      const nextLinks = [...lines, value].join("\n");
      onLinks(nextLinks);
      const added = galleryImages(nextLinks).find((image) => !links.some((item) => item.id === image.id));
      if (added) rememberOrder([...baseOrder, photoLinkKey(added.id)]);
    }
    setLinkDraft("");
  }

  function openPicker(replace: { kind: "upload" | "link" | "pending"; id: string } | null) {
    replaceFor.current = replace;
    if (input.current) input.current.multiple = !replace;
    input.current?.click();
  }

  function filesFromDrop(event: React.DragEvent): File[] {
    return [...(event.dataTransfer.files ?? [])];
  }

  function allowDrop(event: React.DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "copy";
  }

  return (
    <section
      className="photos-block"
      onDragOver={allowDrop}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setDropTarget("");
      }}
    >
      <div className="section-head">
        <h3>Photos</h3>
        <small>{items.length} photo{items.length === 1 ? "" : "s"} · Drag a photo onto any picture to replace it</small>
      </div>
      <div className="photo-grid">
        {items.map((item) => (
          <figure
            key={`${item.kind}-${item.id}`}
            className={dropTarget === item.orderKey ? "photo-tile drop-target" : "photo-tile"}
            onDragEnter={(event) => {
              allowDrop(event);
              setDropTarget(item.orderKey);
            }}
            onDragOver={allowDrop}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropTarget((current) => (current === item.orderKey ? "" : current));
            }}
            onDrop={(event) => {
              allowDrop(event);
              setDropTarget("");
              const files = filesFromDrop(event);
              void upload(files.slice(0, 1), { kind: item.kind, id: item.id });
            }}
          >
            <img src={item.url} alt={alt} />
            {dropTarget === item.orderKey ? <span className="photo-drop-overlay">Drop to replace</span> : null}
            <figcaption>
              <button
                type="button"
                className="btn quiet"
                disabled={busy}
                onClick={() => openPicker({ kind: item.kind, id: item.id })}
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
        <button
          type="button"
          className={dropTarget === "add" ? "photo-add drop-target" : "photo-add"}
          onClick={() => openPicker(null)}
          onDragEnter={(event) => {
            allowDrop(event);
            setDropTarget("add");
          }}
          onDragOver={allowDrop}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropTarget((current) => (current === "add" ? "" : current));
          }}
          onDrop={(event) => {
            allowDrop(event);
            setDropTarget("");
            void upload(filesFromDrop(event));
          }}
        >
          {dropTarget === "add" ? "Drop to add" : "+ Add photo"}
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
          const replace = replaceFor.current;
          replaceFor.current = null;
          if (files.length) void upload(replace ? files.slice(0, 1) : files, replace);
          event.target.value = "";
        }}
      />
      {busy ? <p className="quiet">Saving photos…</p> : null}
      {message ? <p className="form-error">{message}</p> : null}
    </section>
  );
}
