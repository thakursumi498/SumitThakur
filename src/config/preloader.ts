import { siteConfig } from "@/config/site";
import type { PreloaderConfig, PreloaderGreeting } from "@/types/preloader";

/**
 * Script-specific system font fallback stacks so Devanagari, Gurmukhi, and
 * Japanese glyphs render crisply without downloading heavyweight web fonts.
 */
const DEVANAGARI_FALLBACK =
  '"Kohinoor Devanagari", "Noto Sans Devanagari", "Devanagari Sangam MN", "Nirmala UI", "Mangal", sans-serif';
const GURMUKHI_FALLBACK =
  '"Mukta Mahee", "Kohinoor Gurmukhi", "Gurmukhi MN", "Noto Sans Gurmukhi", "Raavi", sans-serif';
const JAPANESE_FALLBACK =
  '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", "Noto Sans JP", sans-serif';

/**
 * Configurable multilingual greeting sequence.
 *
 * Edit greeting text, language codes, or individual durations here without
 * modifying any GSAP timeline or component logic.
 *
 * Total full showcase replay target: ~2.6s (Stage 01 180ms + Stage 02 ~1.40s
 * + Stage 03 280ms + Stage 04 760ms = ~2.62s).
 */
export const PRELOADER_GREETINGS: readonly PreloaderGreeting[] = [
  {
    id: "hello-open",
    text: "Hello",
    lang: "en",
    durationMs: 360,
    ariaLabel: "Hello in English",
  },
  {
    id: "namaste-hi",
    text: "नमस्ते",
    lang: "hi",
    durationMs: 140,
    fontFallback: DEVANAGARI_FALLBACK,
    ariaLabel: "Namaste in Hindi",
  },
  {
    id: "bonjour-fr",
    text: "Bonjour",
    lang: "fr",
    durationMs: 130,
    ariaLabel: "Bonjour in French",
  },
  {
    id: "ciao-it",
    text: "Ciao",
    lang: "it",
    durationMs: 125,
    ariaLabel: "Ciao in Italian",
  },
  {
    id: "hola-es",
    text: "Hola",
    lang: "es",
    durationMs: 125,
    ariaLabel: "Hola in Spanish",
  },
  {
    id: "ola-pt",
    text: "Olá",
    lang: "pt",
    durationMs: 125,
    ariaLabel: "Olá in Portuguese",
  },
  {
    id: "konnichiwa-ja",
    text: "こんにちは",
    lang: "ja",
    durationMs: 140,
    fontFallback: JAPANESE_FALLBACK,
    ariaLabel: "Konnichiwa in Japanese",
  },
  {
    id: "hallo-de",
    text: "Hallo",
    lang: "de",
    durationMs: 125,
    ariaLabel: "Hallo in German",
  },
  {
    id: "sat-sri-akal-pa",
    text: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ",
    lang: "pa",
    durationMs: 155,
    fontFallback: GURMUKHI_FALLBACK,
    ariaLabel: "Sat Sri Akal in Punjabi",
  },
  {
    id: "hello-close",
    text: "Hello",
    lang: "en",
    durationMs: 280,
    ariaLabel: "Hello in English",
  },
] as const;

export const preloaderConfig: PreloaderConfig = {
  enabled: true,
  storageKey: "sumit-portfolio:preloader:v1",
  playOncePerSession: true,
  scrollLockToken: "preloader",
  greetings: PRELOADER_GREETINGS,
  timings: {
    initialFadeInMs: 180,
    exitLeadDelayMs: 40,
    curvedExitDurationMs: 760,
    mobileCurvedExitDurationMs: 680,
    autoStartWindowMs: 600,
    quickExitDurationMs: 360,
    reducedMotionFadeMs: 160,
    failSafeTimeoutMs: 4800,
  },
  curve: {
    viewBoxWidth: 100,
    bodyHeight: 100,
    extraHeight: 30,
    desktopDepth: 30,
    mobileDepth: 18,
  },
  accessibleLabel: `Welcome to ${siteConfig.name}'s portfolio`,
  skipButtonLabel: "Skip intro",
} as const;
