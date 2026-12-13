"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import type { PrintType } from "@/components/print/print-type";

export function PrintsLightbox({
  print,
  onClose,
  initialImage,
}: {
  print: PrintType;
  onClose: () => void;
  initialImage?: string;
}) {
  const t = useTranslations();
  const images = [
    print.MainImage,
    ...(print.Images ?? []).filter((image) => image !== print.MainImage),
  ];
  const [index, setIndex] = useState(() =>
    Math.max(0, images.indexOf(initialImage ?? print.MainImage)),
  );
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft")
        setIndex((current) => (current - 1 + images.length) % images.length);
      if (event.key === "ArrowRight")
        setIndex((current) => (current + 1) % images.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, images.length]);

  const reset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("imagePreview", { title: print.Title })}
      className="fixed inset-0 z-[100] flex flex-col bg-background/95 text-foreground"
    >
      <div className="flex items-center justify-between gap-2 bg-card/90 px-4 py-3">
        <div className="text-sm">
          {print.Title} · {index + 1}/{images.length}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs">{Math.round(zoom * 100)}%</span>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="text-foreground"
            aria-label={t("zoomOut")}
            onClick={() => setZoom((value) => Math.max(value - 0.1, 0.5))}
          >
            −
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="text-foreground"
            aria-label={t("zoomIn")}
            onClick={() => setZoom((value) => Math.min(value + 0.1, 3))}
          >
            +
          </Button>
          <Button
            type="button"
            variant="outline"
            className="text-foreground"
            onClick={reset}
          >
            {t("reset")}
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="text-foreground"
            aria-label={t("closePreview")}
            onClick={onClose}
          >
            ✕
          </Button>
        </div>
      </div>
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const { x, y } = drag.current;
          setOffset((value) => ({
            x: value.x + event.clientX - x,
            y: value.y + event.clientY - y,
          }));
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        {images.length > 1 && (
          <>
            {/* Centered with my-auto: a translate would clash with the Button's
                press effect and move it away from the cursor. */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("previousImage")}
              className="absolute inset-y-0 left-4 z-10 my-auto text-foreground"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() =>
                setIndex(
                  (current) => (current - 1 + images.length) % images.length,
                )
              }
            >
              ‹
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("nextImage")}
              className="absolute inset-y-0 right-4 z-10 my-auto text-foreground"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() =>
                setIndex((current) => (current + 1) % images.length)
              }
            >
              ›
            </Button>
          </>
        )}
        <Image
          src={images[index]}
          alt={t("imagePreview", { title: print.Title })}
          width={1200}
          height={800}
          draggable={false}
          className="max-h-[80vh] max-w-[90vw] select-none object-contain"
          style={{
            width: "auto",
            height: "auto",
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          }}
        />
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-2 overflow-x-auto bg-card/90 px-4 py-3">
          {images.map((image, imageIndex) => (
            <button
              key={`${image}-${imageIndex}`}
              type="button"
              aria-label={t("viewImage", { number: imageIndex + 1 })}
              onClick={() => setIndex(imageIndex)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border ${index === imageIndex ? "border-accent ring-2 ring-accent/70" : "border-border"}`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="64px"
                className="object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}
