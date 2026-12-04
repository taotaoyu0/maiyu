"use client";

/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import { useLocale, type Locale } from "@/lib/i18n";

export type ReferencePhoto = {
  id: string;
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
  lowResolution: boolean;
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024;
const MIN_LONG_EDGE = 1200;
export const MAX_PHOTOS = 5;

const COPY: Record<Locale, {
  dropTitle: string;
  dropHint: string;
  rules: string;
  alt: (index: number, name: string) => string;
  mainRef: string;
  lowResolution: string;
  remove: string;
  countAdded: (count: number) => string;
  addAnother: string;
  tooMany: (max: number) => string;
  wrongType: (name: string) => string;
  tooLarge: (name: string) => string;
  unreadable: (name: string) => string;
}> = {
  en: {
    dropTitle: "Choose photos or drag them here",
    dropHint: "1–5 photos · JPG, PNG or WebP · up to 10 MB each",
    rules: "Long edge should be at least 1200 px, ideally 1600 px. Avoid filters, heavy shadows and cropped faces.",
    alt: (index, name) => `Reference photo ${index + 1}: ${name}`,
    mainRef: "Main reference",
    lowResolution: "Low resolution — a sharper photo is recommended",
    remove: "Remove",
    countAdded: (count) => `${count} of ${MAX_PHOTOS} photos added`,
    addAnother: "Add another photo",
    tooMany: (max) => `You can add up to ${max} photos. Remove one before adding another.`,
    wrongType: (name) => `${name}: please use a JPG, PNG or WebP file.`,
    tooLarge: (name) => `${name}: this file is larger than 10 MB.`,
    unreadable: (name) => `${name}: this image could not be read.`,
  },
  zh: {
    dropTitle: "选择照片，或拖拽到此处",
    dropHint: "1–5 张照片 · JPG、PNG 或 WebP · 每张不超过 10 MB",
    rules: "长边建议至少 1200 像素，1600 像素更佳。请避免滤镜、浓重阴影与裁切脸部。",
    alt: (index, name) => `参考照片 ${index + 1}：${name}`,
    mainRef: "主参考图",
    lowResolution: "分辨率偏低 — 建议更换更清晰的照片",
    remove: "移除",
    countAdded: (count) => `已添加 ${count} / ${MAX_PHOTOS} 张照片`,
    addAnother: "再加一张",
    tooMany: (max) => `最多可添加 ${max} 张照片，请先移除一张再添加。`,
    wrongType: (name) => `${name}：请使用 JPG、PNG 或 WebP 格式。`,
    tooLarge: (name) => `${name}：文件超过 10 MB。`,
    unreadable: (name) => `${name}：无法读取这张图片。`,
  },
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readDimensions(url: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("unreadable"));
    image.src = url;
  });
}

type UploaderProps = {
  photos: ReferencePhoto[];
  onChange: (photos: ReferencePhoto[]) => void;
};

export function ReferenceUploader({ photos, onChange }: UploaderProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const locale = useLocale();
  const copy = COPY[locale];

  async function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    const nextErrors: string[] = [];
    const accepted: ReferencePhoto[] = [];
    let remaining = MAX_PHOTOS - photos.length;

    for (const file of incoming) {
      if (remaining <= 0) {
        nextErrors.push(copy.tooMany(MAX_PHOTOS));
        break;
      }
      if (!ACCEPTED_TYPES.includes(file.type)) {
        nextErrors.push(copy.wrongType(file.name));
        continue;
      }
      if (file.size > MAX_BYTES) {
        nextErrors.push(copy.tooLarge(file.name));
        continue;
      }

      const url = URL.createObjectURL(file);
      try {
        const { width, height } = await readDimensions(url);
        accepted.push({
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: file.size,
          width,
          height,
          url,
          lowResolution: Math.max(width, height) < MIN_LONG_EDGE,
        });
        remaining -= 1;
      } catch {
        URL.revokeObjectURL(url);
        nextErrors.push(copy.unreadable(file.name));
      }
    }

    setErrors(nextErrors);
    if (accepted.length > 0) onChange([...photos, ...accepted]);
  }

  function removePhoto(photo: ReferencePhoto) {
    URL.revokeObjectURL(photo.url);
    setErrors([]);
    onChange(photos.filter((item) => item.id !== photo.id));
  }

  return (
    <>
      <div
        className={`photo-dropzone${isDragging ? " is-dragging" : ""}`}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void addFiles(event.dataTransfer.files);
        }}
      >
        <label className="photo-dropzone-label">
          <input
            ref={inputRef}
            className="photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(event) => {
              void addFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <span className="photo-dropzone-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4M12 4L7.5 8.5M12 4l4.5 4.5" />
              <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />
            </svg>
          </span>
          <span className="photo-dropzone-title">{copy.dropTitle}</span>
          <span className="photo-dropzone-hint">{copy.dropHint}</span>
        </label>
      </div>

      <p className="photo-rules">{copy.rules}</p>

      {errors.length > 0 && (
        <ul className="upload-errors" role="alert">
          {errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      )}

      {photos.length > 0 && (
        <>
          <ul className="photo-grid">
            {photos.map((photo, index) => (
              <li className="photo-item" key={photo.id}>
                <div className="photo-thumb"><img src={photo.url} alt={copy.alt(index, photo.name)} /></div>
                <div className="photo-meta">
                  {index === 0 && <span className="photo-main">{copy.mainRef}</span>}
                  <strong>{photo.name}</strong>
                  <span>{photo.width} × {photo.height} px · {formatSize(photo.size)}</span>
                  {photo.lowResolution && <span className="photo-warning">{copy.lowResolution}</span>}
                </div>
                <button className="photo-remove" type="button" onClick={() => removePhoto(photo)}>{copy.remove}</button>
              </li>
            ))}
          </ul>
          <p className="upload-count">
            <span>{copy.countAdded(photos.length)}</span>
            <button className="photo-add-more" type="button" onClick={() => inputRef.current?.click()}>{copy.addAnother}</button>
          </p>
        </>
      )}
    </>
  );
}
