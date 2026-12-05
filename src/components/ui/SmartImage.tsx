"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

const CLOUDINARY_UPLOAD = /^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\//;

/** Cloudinary delivers resized images itself (f_auto, q_auto); other sources use the Next.js optimizer. */
function cloudinaryLoader({ src, width, quality }: ImageLoaderProps) {
  return src.replace(CLOUDINARY_UPLOAD, (_m, cloud: string) => {
    const q = quality ? `q_${quality}` : "q_auto";
    return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,${q},c_limit,w_${width}/`;
  });
}

export function SmartImage(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  if (CLOUDINARY_UPLOAD.test(src)) {
    return <Image {...props} loader={cloudinaryLoader} alt={props.alt} />;
  }
  return <Image {...props} alt={props.alt} />;
}
