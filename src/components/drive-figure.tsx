"use client";

import { useState } from "react";
import { driveImages, type DriveImage } from "../lib/drive";

function Frame({ image, alt }: { image: DriveImage; alt: string }) {
  const [src, setSrc] = useState(image.thumb);
  const [failed, setFailed] = useState(false);
  return (
    <figure>
      {failed ? (
        <div className="figure-fallback">Preview unavailable</div>
      ) : (
        <img
          src={src}
          alt={alt}
          onError={() => {
            if (src !== image.alternate) setSrc(image.alternate);
            else setFailed(true);
          }}
        />
      )}
      <figcaption>
        <a href={image.href} target="_blank" rel="noreferrer">
          Open in Google Drive
        </a>
      </figcaption>
    </figure>
  );
}

export function DriveFigures({ raw, alt }: { raw: string; alt: string }) {
  const images = driveImages(raw);
  if (images.length === 0) {
    return <p className="quiet">No Drive image yet. Paste a share link to keep it with the post.</p>;
  }
  return (
    <div className={images.length > 1 ? "figures multi" : "figures"}>
      {images.map((image) => (
        <Frame key={image.id} image={image} alt={alt} />
      ))}
    </div>
  );
}
