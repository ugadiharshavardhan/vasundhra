"use client";

import { JewelleryImageViewer } from "./JewelleryImageViewer";

export function PlateZoom({ src, alt }) {
  return <JewelleryImageViewer key={src} mainImage={src} alt={alt} />;
}
