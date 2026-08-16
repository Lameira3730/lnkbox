"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import Cropper, { type Area } from "react-easy-crop";
import { Image as ImageIcon } from "lucide-react";
import { uploadProfilePhoto } from "@/app/account/actions";
import { Button } from "@/components/ui/Button";

interface PhotoPickerProps {
  value: string;
  onChange: (url: string) => void;
  accentColor: string;
}

/** Crops the image to a `size`×`size` square and returns a JPEG Blob. */
async function getCroppedBlob(
  src: string,
  pixelCrop: Area,
  size = 512
): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    size,
    size
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9)
  );
  if (!blob) throw new Error("Failed to generate image");
  return blob;
}

export function PhotoPicker({ value, onChange, accentColor }: PhotoPickerProps) {
  const t = useTranslations("Editor");
  const inputRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixelCrop, setPixelCrop] = useState<Area | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(t("photo.invalidFile"));
      return;
    }

    setError(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setPixelCrop(null);
    setCropSrc(URL.createObjectURL(file));
  }

  function onCropComplete(_: Area, croppedAreaPixels: Area) {
    setPixelCrop(croppedAreaPixels);
  }

  function closeCrop() {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  }

  async function applyCrop() {
    if (!cropSrc || !pixelCrop) return;
    setIsUploading(true);
    setError(null);
    try {
      const blob = await getCroppedBlob(cropSrc, pixelCrop);
      const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
      const formData = new FormData();
      formData.append("photo", file);
      const result = await uploadProfilePhoto(formData);
      if (result.error) {
        setError(t("photo.uploadError"));
      } else if (result.url) {
        onChange(result.url);
        closeCrop();
      }
    } catch {
      setError(t("photo.processError"));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={onFileChange}
        />
        {value ? (
          <img
            src={value}
            alt={t("photo.alt")}
            className="h-24 w-24 shrink-0 rounded-sm border border-stone-200 object-cover dark:border-stone-700"
          />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-sm border border-dashed border-stone-300 bg-stone-50 text-stone-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-500">
            <ImageIcon className="h-6 w-6" aria-hidden />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Button
            variant="outline"
            onClick={() => inputRef.current?.click()}
          >
            {value ? t("photo.change") : t("photo.choose")}
          </Button>
          {value && (
            <Button variant="outline" onClick={() => onChange("")}>
              {t("actions.remove")}
            </Button>
          )}
        </div>
      </div>

      {error && !cropSrc && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {cropSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4">
          <div className="w-full max-w-md border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
              {t("photo.cropTitle")}
            </h3>
            <div className="relative mt-4 h-64 w-full overflow-hidden border border-stone-200 bg-stone-100 dark:border-stone-700 dark:bg-stone-800">
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <label className="mt-4 block text-sm text-stone-600 dark:text-stone-400">
              {t("photo.zoom")}
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
              />
            </label>
            {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={closeCrop} disabled={isUploading}>
                {t("actions.cancel")}
              </Button>
              <Button
                accentColor={accentColor}
                onClick={applyCrop}
                disabled={isUploading}
              >
                {isUploading ? t("photo.uploading") : t("actions.apply")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
