const CLOUDINARY_VIDEO = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(?:v\d+\/)?(.+)\.[a-z0-9]+$/i;

/** Cloudinary video at a given width, in the best codec and quality for the browser. */
export function heroVideoSrc(url: string, width: number): string {
  const m = url.match(CLOUDINARY_VIDEO);
  return m ? `${m[1]}f_auto,q_auto,vc_auto,c_limit,w_${width}/${m[2]}.mp4` : url;
}

/** A still frame of the video (picked by Cloudinary) for the poster. Null for non-Cloudinary URLs. */
export function heroVideoPoster(url: string, width: number): string | null {
  const m = url.match(CLOUDINARY_VIDEO);
  return m ? `${m[1]}so_auto/q_auto,c_limit,w_${width}/${m[2]}.jpg` : null;
}

/** Cloudinary image at a given width (for posters, where next/image can't be used). */
export function imageAtWidth(url: string, width: number): string {
  return url.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
}
