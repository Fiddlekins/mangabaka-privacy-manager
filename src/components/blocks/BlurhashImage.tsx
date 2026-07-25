import {decodeBlurHash} from "fast-blurhash";
import {useEffect, useLayoutEffect, useRef, useState} from "react";

const maxDimension = 32;

export function BlurhashImage(
  {
    src,
    hash,
    alt = "",
    width = 32,
    height = 32,
    className = "",
    forceBlur = false,
  }: {
    src: string;
    hash: string;
    alt?: string;
    width?: number;
    height?: number;
    className?: string;
    forceBlur?: boolean
  }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCached, setIsCached] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const scaledWidth = width > height ? maxDimension : Math.round((maxDimension * width) / height);
  const scaledHeight = height > width ? maxDimension : Math.round((maxDimension * height) / width);

  useLayoutEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsCached(true);
      setIsLoaded(true);
    }
  }, [src]);

  useEffect(() => {
    // Skip decoding blurhash altogether if the image is already cached
    if (!forceBlur && isCached || !hash || !canvasRef.current) {
      return;
    }
    const pixels = decodeBlurHash(hash, scaledWidth, scaledHeight);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const imageData = ctx.createImageData(scaledWidth, scaledHeight);
      imageData.data.set(pixels);
      ctx.putImageData(imageData, 0, 0);
    }
  }, [hash, scaledWidth, scaledHeight, isCached, forceBlur]);

  // Disable CSS transitions if cached
  const transitionClass = isCached ? "" : "transition-opacity duration-250 ease-in-out";

  return (
    <div className={`relative overflow-hidden ${className}`} style={{aspectRatio: `${width}/${height}`}}>
      {/* Skip rendering the canvas if cached  */}
      {(forceBlur || !isCached) && (
        <canvas
          ref={canvasRef}
          width={scaledWidth}
          height={scaledHeight}
          className={`absolute inset-0 w-full h-full object-cover -z-10`}
        />
      )}
      {!forceBlur && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          className={`h-full w-full object-cover ${transitionClass} ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
