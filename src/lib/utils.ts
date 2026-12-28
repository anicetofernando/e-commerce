import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | string, currency = "MZN") {
  const amount = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("pt-MZ", {
    style: "currency",
    currency,
    // Whole meticais as before; cents only when the amount has them (quotations).
    minimumFractionDigits: Number.isInteger(Math.round(amount * 100) / 100) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("pt-MZ", {
    // The server runs on another clock.
    timeZone: "Africa/Maputo",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("pt-MZ", {
    // The server runs on another clock.
    timeZone: "Africa/Maputo",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function generateOrderNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `ALB-${year}-${random}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/** A same-site path to return to after login ("/cotacao"), or null for anything else (other sites, "//x", "/\\x"). */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return /^\/(?![/\\])[\w\-./?=&%]*$/.test(value) ? value : null;
}
