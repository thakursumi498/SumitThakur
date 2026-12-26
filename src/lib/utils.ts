import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { parseHttpOrigin } from "./site-origin";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function getBaseUrl(): string {
  const deploymentHostname = process.env.VERCEL_URL;
  return (
    parseHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL)?.origin ??
    (deploymentHostname ? parseHttpOrigin(`https://${deploymentHostname}`)?.origin : null) ??
    "http://localhost:3000"
  );
}

export function absoluteUrl(path = "/"): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getBaseUrl()}${normalizedPath}`;
}
