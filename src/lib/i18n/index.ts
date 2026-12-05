import { bn } from "./dictionaries/bn";
import { en, type Dictionary } from "./dictionaries/en";
import {
  LOCALES,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "./types";

export type { Dictionary, Locale };
export { LOCALES, LOCALE_LABELS, LOCALE_STORAGE_KEY } from "./types";

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  bn,
};

type Primitive = string | number | boolean;

type PathImpl<T, Key extends keyof T> = Key extends string
  ? T[Key] extends Primitive
    ? Key
    : T[Key] extends Record<string, unknown>
      ? `${Key}.${PathImpl<T[Key], keyof T[Key]>}`
      : never
  : never;

export type TranslationKey = PathImpl<Dictionary, keyof Dictionary>;

function getByPath(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

export function translate(
  dict: Dictionary,
  key: string,
  params?: Record<string, string | number>,
): string {
  const template = getByPath(dict, key) ?? getByPath(en, key) ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    params[name] != null ? String(params[name]) : `{${name}}`,
  );
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function readStoredLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(raw)) return raw;
  } catch {
    /* ignore */
  }
  return "en";
}

export function storeLocale(locale: Locale) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
}
