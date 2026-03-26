'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  label?: string;
  fallbackLabel?: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
}

function getWikimediaFallback(src: string): string | null {
  const match = src.match(/\/([^/]+?)(?:\?.*)?$/);
  if (!match) return null;

  const fileName = decodeURIComponent(match[1]).replace(/^\d+px-/, '');
  if (!fileName || !src.includes('wikimedia.org')) return null;

  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}`;
}

function getInitials(label: string): string {
  return label
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((segment) => segment[0]?.toUpperCase() ?? '')
    .join('');
}

export function SmartImage({
  src,
  alt,
  label,
  fallbackLabel,
  className,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
}: SmartImageProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  const sources = useMemo(() => {
    const candidates = [src, getWikimediaFallback(src)].filter(
      (value, index, array): value is string => Boolean(value) && array.indexOf(value) === index,
    );
    return candidates;
  }, [src]);

  const currentSource = sources[imageIndex];
  const initials = getInitials(label ?? alt ?? fallbackLabel ?? 'TG');

  if (!currentSource || failed) {
    return (
      <div
        className={className}
        aria-label={alt}
      >
        <div className="flex h-full w-full items-end bg-gradient-to-br from-slate-200 via-slate-100 to-blue-100 p-3 text-slate-700">
          <div>
            <p className="text-2xl font-black tracking-tight">{initials}</p>
            <p className="text-xs font-medium text-slate-500">{fallbackLabel ?? 'Imagen no disponible'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={currentSource}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      sizes={sizes}
      priority={priority}
      className={className}
      unoptimized
      onError={() => {
        if (imageIndex < sources.length - 1) {
          setImageIndex((current) => current + 1);
          return;
        }
        setFailed(true);
      }}
    />
  );
}