import { getMediaAsset, type MediaAsset } from './gallery';
import { resolvePublicAsset } from '../utils/publicAsset';
import type { WebPreviewPayload } from '../context/FloatingPreviewContext';

export interface SoftwareProject {
  id: string;
  folio: string;
  title: string;
  subtitle: string;
  status: 'SHIPPED' | 'CLIENT-READY' | 'IN PRODUCTION';
  circa: string;
  role: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  summary: string;
  problem: string;
  architecture: string[];
  outcome: string;
  previewKind: 'image' | 'autocaption-schematic' | 'upcoming-slot';
  media?: MediaAsset;
  liveUrl?: string;
  liveLabel?: string;
  githubUrl?: string;
  reelId?: string;
  demoReels?: { reelId: string; label: string }[];
  interactiveDemoId?: 'daily-wisdom';
  webPreview?: WebPreviewPayload;
  githubPreview?: WebPreviewPayload;
}

export const SOFTWARE_PROJECTS: SoftwareProject[] = [
  {
    id: 'lumina-dental-studio',
    folio: 'FOLIO 01',
    title: 'LUMINA DENTAL STUDIO',
    subtitle: 'Client-Ready Full-Stack Dental Platform & 7-Role Clinic Workstation',
    status: 'CLIENT-READY',
    circa: '2026',
    role: 'Full-Stack Designer & AI-Assisted Builder',
    stack: [
      'Tailwind CSS',
      'Vanilla JS',
      'Netlify Functions',
      'Supabase Postgres',
      'Stripe',
      'White-Label Docs',
    ],
    metrics: [
      { label: 'WORKSTATIONS', value: '7 RBAC ROLES' },
      { label: 'HANDOFF', value: 'CLIENT-READY DOCS' },
      { label: 'SECURITY', value: 'STRICT CSP + PGSQL' },
    ],
    summary:
      'Client-ready dental practice web platform and white-label clinic operations suite—combining a high-conversion marketing site, interactive smile comparisons, cost estimator, 4-step booking wizard, patient portal, and 7-role clinic EHR/billing workstation packaged with complete deployment and white-label rebranding instructions.',
    problem:
      'Boutique dental practices typically stitch together disconnected brochure templates, third-party booking widgets, and separate billing tools—creating fragmented patient experiences and costly custom agency rebuilds.',
    architecture: [
      'Public patient-facing site featuring filterable treatment catalogs, a macro before/after comparison slider, live insurance & FlexPay cost calculator, emergency triage modal, and Staff CMS-managed promos and reviews.',
      'Seven server-enforced role workspaces (Patient, Front Desk 3-pane calendar, Nurse, Doctor with 32-tooth interactive odontogram, Billing Officer, Social Media CMS, and Admin) backed by Netlify Functions and Supabase PostgreSQL 15+.',
      'Production security invariants including non-overlapping btree_gist appointment locking, integer-cent Stripe billing ledgers, short-lived signed clinical file URLs, strict CSP headers, and zero inline scripts.',
      'Packaged as a turnkey private commercial template with step-by-step client setup instructions, ordered SQL migrations (001–010), WhatsApp/n8n concierge workflows, automated test suite, and an AI-agent white-label customization prompt.',
    ],
    outcome:
      'Delivered a turnkey, client-ready clinical web platform with full operator and white-label handoff documentation ready for real clinic deployment.',
    previewKind: 'image',
    media: getMediaAsset('software-lumina'),
    liveUrl: 'https://quiet-meadow-4827.netlify.app/',
    liveLabel: 'LIVE DEMO',
    webPreview: {
      kind: 'web',
      id: 'lumina-web',
      domainLabel: 'QUIET-MEADOW-4827.NETLIFY.APP',
      footerHint: 'OPEN LIVE DEMO ↗',
      slides: [
        {
          hash: '#hero',
          label: '#HERO',
          imageUrl: resolvePublicAsset('/media/previews/preview-lumina-1.webp'),
          aspectRatio: 1.6,
          alt: 'Lumina Dental Studio — Hero preview',
        },
        {
          hash: '#services',
          label: '#SERVICES',
          imageUrl: resolvePublicAsset('/media/previews/preview-lumina-2.webp'),
          aspectRatio: 1.6,
          alt: 'Lumina Dental Studio — Smile transformations and slider',
        },
        {
          hash: '#booking',
          label: '#BOOKING',
          imageUrl: resolvePublicAsset('/media/previews/preview-lumina-3.webp'),
          aspectRatio: 1.6,
          alt: 'Lumina Dental Studio — Cost estimator and booking',
        },
      ],
    },
  },
  {
    id: 'autocaption-studio',
    folio: 'FOLIO 02',
    title: 'AUTOCAPTION STUDIO',
    subtitle: 'Local Speech-to-Caption & 60fps Motion Render Pipeline',
    status: 'SHIPPED',
    circa: '2026',
    role: 'Creator & AI-Assisted Product Builder',
    stack: ['Python', 'Rust Crates', 'Faster-Whisper', 'HyperFrames', 'Remotion 4', 'MCP'],
    metrics: [
      { label: 'ALIGNMENT', value: 'WORD-LEVEL + VAD' },
      { label: 'RENDER PARITY', value: '1:1 PREVIEW / MP4' },
      { label: 'AUTOMATION', value: 'LOCAL MCP SERVER' },
    ],
    summary:
      'End-to-end local video captioning and motion-graphics production environment engineered through AI-assisted development workflows, pairing offline Faster-Whisper transcription with deterministic 60fps HyperFrames and Remotion 4 rendering.',
    problem:
      'Cloud captioning tools introduce subscription lock-in, imprecise syllable timing, and visual drift between interactive browser previews and final encoded MP4 exports.',
    architecture: [
      'Offline CUDA and CPU inference via Faster-Whisper paired with Silero VAD segmentation to eliminate silence hallucinations and lock word-level timestamps.',
      'Frame-accurate RMS vocal energy extraction driving dynamic typography scale, kinetic capsules, and beat-synced transitions without manual keyframing.',
      'Unified browser-to-FFmpeg render contract across HyperFrames and Remotion 4 ensuring 1:1 visual parity between live scrubbers and exported 60fps MP4 deliverables.',
      'Exposed Model Context Protocol (MCP) tool endpoints allowing agentic workflows to ingest footage, edit transcript timings, and trigger batch renders locally.',
    ],
    outcome:
      'Eliminated external cloud dependencies while cutting short-form motion-caption turnaround to a repeatable local pipeline.',
    previewKind: 'image',
    media: getMediaAsset('software-autocaption'),
    githubUrl: 'https://github.com/Mightyiest/AutoCaption',
    demoReels: [
      { reelId: 'reel-autocaption-saas', label: 'SAAS LAUNCH' },
      { reelId: 'reel-autocaption-motion', label: 'WORDS IN MOTION' },
    ],
    githubPreview: {
      kind: 'web',
      id: 'autocaption-github',
      domainLabel: 'GITHUB.COM/MIGHTIEST/AUTOCAPTION',
      footerHint: 'VIEW ON GITHUB ↗',
      slides: [
        {
          hash: '#repo',
          label: '#REPO',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-autocaption-1.webp'),
          aspectRatio: 1.6,
          alt: 'AutoCaption GitHub repository file tree',
        },
        {
          hash: '#readme',
          label: '#README',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-autocaption-2.webp'),
          aspectRatio: 1.6,
          alt: 'AutoCaption GitHub README documentation',
        },
      ],
    },
  },
  {
    id: 'truehour',
    folio: 'FOLIO 03',
    title: 'TRUEHOUR',
    subtitle: 'Offline-First Activity Ledger & Automated Client Billing',
    status: 'SHIPPED',
    circa: '2026',
    role: 'Product Director & AI-Assisted Builder',
    stack: ['Python', 'PyQt6', 'Rust', 'SQLite', 'HTML/PDF Billing'],
    metrics: [
      { label: 'STORAGE', value: 'LOCAL SQLITE WAL' },
      { label: 'INTEGRITY', value: 'MONOTONIC + RECOVERY' },
      { label: 'EXPORTS', value: 'HTML / PDF INVOICE' },
    ],
    summary:
      'Privacy-preserving desktop time-tracking system that logs active application windows locally, recovers cleanly from unexpected shutdowns, and compiles verified client invoices.',
    problem:
      'Freelance creative and engineering sessions frequently span disconnected tools while cloud trackers require intrusive screenshots or lose active session state during crashes.',
    architecture: [
      'Built an offline-first active window observer in Python and PyQt6 backed by local SQLite persistence and native OS icon extraction.',
      'Enforced monotonic timestamp verification alongside atomic checkpoint writes so abrupt power loss or sleep transitions trigger deterministic crash recovery.',
      'Structured rule-based project categorization and automated HTML/PDF billing ledger generation directly from verified session blocks.',
    ],
    outcome:
      'Replaced manual timesheet reconstruction with an auditable local ledger that converts tracked studio hours straight into client invoices.',
    previewKind: 'image',
    media: getMediaAsset('software-truehour'),
    liveUrl: 'https://mightyiest.github.io/TrueHour/',
    githubUrl: 'https://github.com/Mightyiest/TrueHour',
    reelId: 'reel-truehour-demo',
    webPreview: {
      kind: 'web',
      id: 'truehour-web',
      domainLabel: 'MIGHTIEST.GITHUB.IO/TRUEHOUR',
      footerHint: 'OPEN LIVE SITE ↗',
      slides: [
        {
          hash: '#overview',
          label: '#OVERVIEW',
          imageUrl: resolvePublicAsset('/media/previews/preview-truehour-live-1.webp'),
          aspectRatio: 1.6,
          alt: 'TrueHour website — Overview & app simulation',
        },
        {
          hash: '#features',
          label: '#FEATURES',
          imageUrl: resolvePublicAsset('/media/previews/preview-truehour-live-2.webp'),
          aspectRatio: 1.6,
          alt: 'TrueHour website — Features & local activity ledger',
        },
        {
          hash: '#billing',
          label: '#BILLING',
          imageUrl: resolvePublicAsset('/media/previews/preview-truehour-live-3.webp'),
          aspectRatio: 1.6,
          alt: 'TrueHour website — Setup & automated billing',
        },
      ],
    },
    githubPreview: {
      kind: 'web',
      id: 'truehour-github',
      domainLabel: 'GITHUB.COM/MIGHTIEST/TRUEHOUR',
      footerHint: 'VIEW ON GITHUB ↗',
      slides: [
        {
          hash: '#repo',
          label: '#REPO',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-truehour-1.webp'),
          aspectRatio: 1.6,
          alt: 'TrueHour GitHub repository file tree',
        },
        {
          hash: '#readme',
          label: '#README',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-truehour-2.webp'),
          aspectRatio: 1.6,
          alt: 'TrueHour GitHub README documentation',
        },
      ],
    },
  },
  {
    id: 'taptap',
    folio: 'FOLIO 04',
    title: 'TAPTAP',
    subtitle: 'Low-Latency 3D Spatial Mechanical Keyboard Soundstage',
    status: 'SHIPPED',
    circa: '2026',
    role: 'Sound Designer & AI-Assisted Builder',
    stack: ['Rust', 'Tauri v2', 'WASAPI', 'Win32 Hooks', 'Web Audio HRTF'],
    metrics: [
      { label: 'BINARY FOOTPRINT', value: '~4.5 MB STEALTH' },
      { label: 'HOOK LATENCY', value: 'WIN32 LL + WASAPI' },
      { label: 'SPATIAL MODEL', value: '65% / TKL HRTF' },
    ],
    summary:
      'Stealth Windows tray application rewritten in Rust and Tauri v2 to synthesize real-time 3D binaural mechanical switch acoustics from global low-level input hooks.',
    problem:
      'Electron-based soundboard utilities consume hundreds of megabytes of resident memory and introduce audible buffer lag between physical key actuation and acoustic playback.',
    architecture: [
      'Migrated core runtime to Rust + Tauri v2, reducing the idle background tray binary footprint to ~4.5 MB with minimal memory pressure.',
      'Implemented native Win32 WH_KEYBOARD_LL and WH_MOUSE_LL hooks mapped onto 65% and TKL physical key coordinate matrices for accurate left-to-right azimuth.',
      'Paired WASAPI low-latency audio scheduling with Web Audio HRTF binaural spatialization and velocity-sensitive downstroke/upstroke sample layering.',
      'Designed encrypted .tap sound vault archives to bundle proprietary switch recordings with fast startup decompression.',
    ],
    outcome:
      'Delivered instantaneous tactile audio feedback across system-wide typing and mouse events inside a whisper-light native tray footprint.',
    previewKind: 'image',
    media: getMediaAsset('software-taptap'),
    liveUrl: 'https://mightyiest.github.io/taptap/',
    githubUrl: 'https://github.com/Mightyiest/taptap',
    webPreview: {
      kind: 'web',
      id: 'taptap-web',
      domainLabel: 'MIGHTIEST.GITHUB.IO/TAPTAP',
      footerHint: 'OPEN LIVE SITE ↗',
      slides: [
        {
          hash: '#overview',
          label: '#OVERVIEW',
          imageUrl: resolvePublicAsset('/media/previews/preview-taptap-live-1.webp'),
          aspectRatio: 1.6,
          alt: 'TapTap website — Overview',
        },
        {
          hash: '#soundstage',
          label: '#SOUNDSTAGE',
          imageUrl: resolvePublicAsset('/media/previews/preview-taptap-live-2.webp'),
          aspectRatio: 1.6,
          alt: 'TapTap website — Interactive spatial soundstage',
        },
        {
          hash: '#download',
          label: '#DOWNLOAD',
          imageUrl: resolvePublicAsset('/media/previews/preview-taptap-live-3.webp'),
          aspectRatio: 1.6,
          alt: 'TapTap website — Download & technical specs',
        },
      ],
    },
    githubPreview: {
      kind: 'web',
      id: 'taptap-github',
      domainLabel: 'GITHUB.COM/MIGHTIEST/TAPTAP',
      footerHint: 'VIEW ON GITHUB ↗',
      slides: [
        {
          hash: '#repo',
          label: '#REPO',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-taptap-1.webp'),
          aspectRatio: 1.6,
          alt: 'TapTap GitHub repository file tree',
        },
        {
          hash: '#readme',
          label: '#README',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-taptap-2.webp'),
          aspectRatio: 1.6,
          alt: 'TapTap GitHub README documentation',
        },
      ],
    },
  },
  {
    id: 'vs-theme-maker',
    folio: 'FOLIO 05',
    title: 'VS MD THEME MAKER',
    subtitle: 'Live Markdown CSS Variable & Workspace Theme Studio',
    status: 'SHIPPED',
    circa: '2026',
    role: 'UI Designer & AI-Assisted Product Builder',
    stack: ['JavaScript', 'HTML5', 'CSS3', 'VS Code', 'Antigravity IDE'],
    metrics: [
      { label: 'INSPECTOR', value: 'LIVE CSS TOKENS' },
      { label: 'PRESETS', value: 'CATPPUCCIN / NORD+' },
      { label: 'INSTALL', value: '1-CLICK WORKSPACE' },
    ],
    summary:
      'Browser-based Markdown preview styling workbench for VS Code and Antigravity IDE featuring live CSS custom property inspection and one-click project injection.',
    problem:
      'Customizing Markdown preview typography, code-block contrast, and token palettes across IDE workspaces normally requires blind trial-and-error inside nested JSON settings.',
    architecture: [
      'Constructed a real-time Markdown DOM preview bound directly to live CSS variable token controls for heading cadence, surface contrast, and syntax accents.',
      'Bundled a curated preset library spanning Catppuccin, Tokyo Night, Nord, and Obsidian Dark with instant diffable stylesheet output.',
      'Added one-click workspace stylesheet export tailored for immediate drop-in installation inside VS Code and Antigravity IDE projects.',
    ],
    outcome:
      'Turned fragmented IDE Markdown styling into a visual, deterministic token-authoring loop.',
    previewKind: 'image',
    media: getMediaAsset('software-vs-theme'),
    githubUrl: 'https://github.com/Mightyiest/VS-Markdown-Theme-Maker',
    githubPreview: {
      kind: 'web',
      id: 'vstheme-github',
      domainLabel: 'GITHUB.COM/MIGHTIEST/VS-MARKDOWN-THEME-MAKER',
      footerHint: 'VIEW ON GITHUB ↗',
      slides: [
        {
          hash: '#repo',
          label: '#REPO',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-vstheme-1.webp'),
          aspectRatio: 1.6,
          alt: 'VS MD Theme Maker GitHub repository file tree',
        },
        {
          hash: '#readme',
          label: '#README',
          imageUrl: resolvePublicAsset('/media/previews/preview-gh-vstheme-2.webp'),
          aspectRatio: 1.6,
          alt: 'VS MD Theme Maker GitHub README preview gallery',
        },
      ],
    },
  },
  {
    id: 'daily-wisdom-wallpaper',
    folio: 'FOLIO 06',
    title: 'DAILY WISDOM & VERSES',
    subtitle: 'Steam Wallpaper Engine Interactive Web Wallpaper',
    status: 'SHIPPED',
    circa: '2026',
    role: 'Creator & AI-Assisted Builder',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Wallpaper Engine', 'SafeStorage'],
    metrics: [
      { label: 'PLATFORM', value: 'STEAM WORKSHOP' },
      { label: 'RELEASE', value: 'V1.6.0 · 130 QUOTES' },
      { label: 'SUBSCRIBERS', value: '270+ ACTIVE' },
    ],
    summary:
      'Customizable dynamic-resolution Web wallpaper published on Steam Wallpaper Engine (v1.6.0) featuring 130 quotes across Stoicism, Mindset, Bible, and Quran with multi-verse fade slideshows and non-repeating daily rotation.',
    problem:
      'Standard rotating quote wallpapers repeat recent entries unpredictably and reset the active quote whenever Wallpaper Engine reloads or switches display resolutions.',
    architecture: [
      'Dynamic hash-based quote ID generation paired with SafeStorage 7-day no-repeat history and block-seed caching across reloads.',
      'Multi-verse fade-in/fade-out passage slideshow with progress dots and automatic length-adaptive font scaling across 130 curated quotes.',
      'Native Wallpaper Engine property listeners for category toggles, typography, minimal clock/date display, and fullscreen pause support.',
    ],
    outcome:
      'Published on Steam Workshop (v1.6.0) with 270+ active subscribers using it as a minimal desktop companion.',
    previewKind: 'image',
    media: getMediaAsset('software-daily-wisdom'),
    liveUrl: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3644872633',
    liveLabel: 'STEAM WORKSHOP',
    interactiveDemoId: 'daily-wisdom',
    webPreview: {
      kind: 'web',
      id: 'daily-wisdom-steam',
      domainLabel: 'STEAMCOMMUNITY.COM // WORKSHOP',
      footerHint: 'OPEN STEAM WORKSHOP ↗',
      slides: [
        {
          hash: '#workshop',
          label: '#WORKSHOP',
          imageUrl: resolvePublicAsset('/media/previews/preview-daily-wisdom-1.webp'),
          aspectRatio: 1.0487,
          alt: 'Daily Wisdom & Verses — Steam Workshop listing',
        },
        {
          hash: '#details',
          label: '#DETAILS',
          imageUrl: resolvePublicAsset('/media/previews/preview-daily-wisdom-2.webp'),
          aspectRatio: 1.0487,
          alt: 'Daily Wisdom & Verses — Changelog & workshop details',
        },
      ],
    },
  },
];

export function getSoftwareProjectById(id: string | null): SoftwareProject | null {
  if (!id) return null;
  return SOFTWARE_PROJECTS.find((proj) => proj.id === id) ?? null;
}
