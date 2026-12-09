import { getMediaAsset, type MediaAsset } from './gallery';
import { resolvePublicAsset } from '../utils/publicAsset';
import type { VideoPreviewPayload } from '../context/FloatingPreviewContext';

export type ReelCategory =
  | 'AUTOMOTIVE 3D'
  | 'CLIENT REELS'
  | 'SOFTWARE DEMO'
  | 'GENAI COMMERCIAL'
  | 'GENAI SHORTS'
  | 'GENAI LONG FORM';

export interface MotionReel {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: ReelCategory;
  aspect: '16:9' | '9:16';
  sourceType: 'youtube' | 'gdrive' | 'video' | 'slot';
  embedUrl?: string;
  externalUrl?: string;
  poster?: MediaAsset;
  previewVideoUrl?: string;
  description: string;
  tools: string[];
  circa: string;
}

export const MOTION_REELS: MotionReel[] = [
  {
    id: 'reel-ferrari-599',
    code: 'REEL 01',
    title: 'FERRARI 599 // DARK STUDIO REEL',
    subtitle: 'Automotive 3D Lookdev & Camera Choreography',
    category: 'AUTOMOTIVE 3D',
    aspect: '16:9',
    sourceType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/tTRykCs0nnQ?rel=0',
    externalUrl: 'https://youtu.be/tTRykCs0nnQ',
    previewVideoUrl: resolvePublicAsset('/media/reel-previews/reel-ferrari-599.mp4'),
    poster: getMediaAsset('ferrari-599-hero'),
    description:
      'Full-length dark studio Cycles showcase tracing rim-lit coachwork reflections, caliper macro passes, and multi-pass compositing.',
    tools: ['Blender Cycles', 'Dark Studio Lighting', 'Compositing'],
    circa: '2025',
  },
  {
    id: 'reel-truehour-demo',
    code: 'REEL 02',
    title: 'TRUEHOUR // PRODUCT WALKTHROUGH',
    subtitle: 'Offline-First Time Ledger & Billing Demo',
    category: 'SOFTWARE DEMO',
    aspect: '16:9',
    sourceType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/9Vu8l8hcTHY?rel=0',
    externalUrl: 'https://youtu.be/9Vu8l8hcTHY',
    previewVideoUrl: resolvePublicAsset('/media/reel-previews/reel-truehour-demo.mp4'),
    poster: getMediaAsset('software-truehour'),
    description:
      'Live walkthrough of TrueHour capturing active desktop windows, resolving OS application icons, and generating client-ready HTML/PDF invoices.',
    tools: ['Python', 'PyQt6', 'SQLite', 'HTML/PDF Billing'],
    circa: '2026',
  },
  {
    id: 'reel-motion-bugatti',
    code: 'REEL 03',
    title: 'BUGATTI // MONOCHROME MOTION',
    subtitle: 'Vertical 3D Camera Rigging Study',
    category: 'AUTOMOTIVE 3D',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1OJtsT4ygKoVT9qgjVzYmW9Se15o_WCoP/preview',
    externalUrl:
      'https://drive.google.com/file/d/1OJtsT4ygKoVT9qgjVzYmW9Se15o_WCoP/view?usp=sharing',
    poster: getMediaAsset('motion-bugatti'),
    description:
      'Vertical automotive motion study pairing tight spline camera sweeps with monochrome studio specular control.',
    tools: ['Blender 4.4', 'Camera Rigging', 'Monochrome Lookdev'],
    circa: '2025',
  },
  {
    id: 'reel-motion-supra',
    code: 'REEL 04',
    title: 'TOYOTA SUPRA // SPECULAR CUT',
    subtitle: 'Vertical 3D Tracking & Grading Study',
    category: 'AUTOMOTIVE 3D',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1l3Xf2y8xjTUvLnes8MKe4QxvoLOPlrh5/preview',
    externalUrl:
      'https://drive.google.com/file/d/1l3Xf2y8xjTUvLnes8MKe4QxvoLOPlrh5/view?usp=sharing',
    poster: getMediaAsset('motion-supra'),
    description:
      'Short-form vertical cut driven by kinetic camera tracking, sharp highlight roll-off, and rhythmic edit pacing.',
    tools: ['Blender 4.4', 'Motion Tracking', 'Specular Grading'],
    circa: '2025',
  },
  {
    id: 'reel-motion-gtr',
    code: 'REEL 05',
    title: 'NISSAN GT-R // VERTICAL CUT',
    subtitle: 'Rim-Lit Chassis Motion Study',
    category: 'AUTOMOTIVE 3D',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1TkmuROsHbdosdn7aVKTVUqZgDBDKQnXj/preview',
    externalUrl:
      'https://drive.google.com/file/d/1TkmuROsHbdosdn7aVKTVUqZgDBDKQnXj/view?usp=sharing',
    poster: getMediaAsset('motion-gtr'),
    description:
      'Low-key 9:16 automotive reel isolating wide rear-quarter lighting and aggressive vertical framing.',
    tools: ['Blender 4.4', 'Rim Lighting', 'Vertical Cut'],
    circa: '2025',
  },
  {
    id: 'reel-revive-aligner',
    code: 'REEL 06',
    title: 'REVIVE DENTAL // 3D ALIGNER REEL',
    subtitle: 'Client Social Campaign · Floating Clear Aligners',
    category: 'CLIENT REELS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1Lgz8b84f2pTrslXtkACX2zU9CKGLBhzq/preview',
    externalUrl:
      'https://drive.google.com/file/d/1Lgz8b84f2pTrslXtkACX2zU9CKGLBhzq/view?usp=sharing',
    poster: getMediaAsset('revive-reel-aligner-3d'),
    description:
      'Client production reel combining custom Blender 3D aligner geometry with synchronized motion typography for Revive Dental (US).',
    tools: ['Blender 3D', 'After Effects', 'CapCut'],
    circa: '2026',
  },
  {
    id: 'reel-revive-fear',
    code: 'REEL 07',
    title: 'REVIVE DENTAL // 72% DENTAL FEAR',
    subtitle: 'Client Social Campaign · US 3D Map Sequence',
    category: 'CLIENT REELS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1CHNGxFGCJbcIciaPxpeWvV9Ux3BzJIeS/preview',
    externalUrl:
      'https://drive.google.com/file/d/1CHNGxFGCJbcIciaPxpeWvV9Ux3BzJIeS/view?usp=sharing',
    poster: getMediaAsset('revive-reel-dental-fear'),
    description:
      'Data-led vertical motion graphic translating US patient anxiety statistics into a 3D animated map narrative.',
    tools: ['Blender 3D', 'After Effects', 'CapCut'],
    circa: '2026',
  },
  {
    id: 'reel-revive-flawless',
    code: 'REEL 08',
    title: 'REVIVE DENTAL // FLAWLESS COSMETICS',
    subtitle: 'Client Social Campaign · Optical Aligner Cut',
    category: 'CLIENT REELS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1K-yn-dKmWHoVQ1Cj5yxi3pnUoYiJoaps/preview',
    externalUrl:
      'https://drive.google.com/file/d/1K-yn-dKmWHoVQ1Cj5yxi3pnUoYiJoaps/view?usp=sharing',
    poster: getMediaAsset('revive-reel-flawless'),
    description:
      'High-refraction clear aligner spot produced for Revive Dental (US), pairing physically shaded resin shells with editorial motion graphics.',
    tools: ['Blender Refraction', 'After Effects', 'Revive Dental (US)'],
    circa: '2026',
  },
  {
    id: 'reel-genai-pearl-keynote',
    code: 'GENAI 01',
    title: 'PEARL AI FOR DOCTORS // KEYNOTE FILM',
    subtitle: 'Long-Form Animated Clinical & Financial Presentation',
    category: 'GENAI LONG FORM',
    aspect: '16:9',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/10sks2JZnNkvVr_tNqDEME9JTzte1Upcf/preview',
    externalUrl:
      'https://drive.google.com/file/d/10sks2JZnNkvVr_tNqDEME9JTzte1Upcf/view?usp=sharing',
    poster: getMediaAsset('genai-pearl-keynote'),
    description:
      'High-impact 3D animated clinical and financial stage presentation engineered to communicate diagnostic value, eliminate operatory friction, and drive trial sign-ups—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Antigravity IDE',
      'Google Flow',
      'Kling',
      'ElevenLabs',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-roseluxe-01',
    code: 'GENAI 02',
    title: 'ROSELUXE // COMMERCIAL DRAFT 01',
    subtitle: 'GenAI Lifestyle & Fashion Spot · Test Draft I',
    category: 'GENAI COMMERCIAL',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1lgpfTvQ2Q6AHaecCCfANByUtan8wwDEr/preview',
    externalUrl:
      'https://drive.google.com/file/d/1lgpfTvQ2Q6AHaecCCfANByUtan8wwDEr/view?usp=sharing',
    poster: getMediaAsset('genai-roseluxe-01'),
    description:
      'Resort lifestyle test draft produced with locked character styling, natural daylight grain, and AI-driven camera continuity—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Nano Banana 2.1',
      'Omni 1.2 Google Flow',
      'Google TTS',
      'Antigravity IDE',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-roseluxe-02',
    code: 'GENAI 03',
    title: 'ROSELUXE // COMMERCIAL DRAFT 02',
    subtitle: 'GenAI Resort Editorial Cut · Test Draft II',
    category: 'GENAI COMMERCIAL',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1xgDIDjWdPcFByyJciwAOvmpqtsHPt45G/preview',
    externalUrl:
      'https://drive.google.com/file/d/1xgDIDjWdPcFByyJciwAOvmpqtsHPt45G/view?usp=sharing',
    poster: getMediaAsset('genai-roseluxe-02'),
    description:
      'Botanical villa editorial commercial cut pairing serene motion cadence with voiceover-paced AI generation—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Nano Banana 2.1',
      'Omni 1.2 Google Flow',
      'Google TTS',
      'Antigravity IDE',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-roseluxe-03',
    code: 'GENAI 04',
    title: 'ROSELUXE // COMMERCIAL DRAFT 03',
    subtitle: 'GenAI Poolside Campaign Cut · Test Draft III',
    category: 'GENAI COMMERCIAL',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/15OsQmKMg7Twms8qf12omUz-GypUgXuq7/preview',
    externalUrl:
      'https://drive.google.com/file/d/15OsQmKMg7Twms8qf12omUz-GypUgXuq7/view?usp=sharing',
    poster: getMediaAsset('genai-roseluxe-03'),
    description:
      'High-contrast poolside commercial sequence balancing sunlight speculars, wardrobe lock, and vertical rhythm—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Nano Banana 2.1',
      'Omni 1.2 Google Flow',
      'Google TTS',
      'Antigravity IDE',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-white-spots',
    code: 'GENAI 05',
    title: 'THE MYSTERY OF WHITE SPOTS',
    subtitle: 'Character-Locked GenAI Short · Icon Resin Treatment',
    category: 'GENAI SHORTS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1_gesf8bJeVk-zqAby4ZNrPVAcjFf_O4c/preview',
    externalUrl:
      'https://drive.google.com/file/d/1_gesf8bJeVk-zqAby4ZNrPVAcjFf_O4c/view?usp=sharing',
    poster: getMediaAsset('genai-white-spots'),
    description:
      'Consistent stylized character short produced through a Git-tracked Antigravity IDE asset registry: honey-brown lob character, vanity mirror opener, enamel macro cuts, and clinic consult—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Antigravity IDE',
      'Google Flow',
      'Adobe Firefly',
      'Kling',
      'ElevenLabs',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-bruxism',
    code: 'GENAI 06',
    title: 'STOP BRUXISM // 200-LB NIGHTTIME BITE',
    subtitle: 'Character-Locked GenAI Short · Nightguard Campaign',
    category: 'GENAI SHORTS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1KRF_qms83KwvfKROVoMfNUDrFHCE5Ozt/preview',
    externalUrl:
      'https://drive.google.com/file/d/1KRF_qms83KwvfKROVoMfNUDrFHCE5Ozt/view?usp=sharing',
    poster: getMediaAsset('genai-bruxism'),
    description:
      'Narrative AI commercial contrasting nocturnal jaw clenching and enamel micro-fractures with custom clinical nightguard protection—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Antigravity IDE',
      'Google Flow',
      'Kling',
      'ElevenLabs',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-snap-on-veneers',
    code: 'GENAI 07',
    title: '$19.99 SNAP-ON VENEERS EXPOSED',
    subtitle: 'Character-Locked GenAI Short · Viral Ad Debunk',
    category: 'GENAI SHORTS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1_lIu3NFheizPGjVNaqG0oXTEtYUxHDbk/preview',
    externalUrl:
      'https://drive.google.com/file/d/1_lIu3NFheizPGjVNaqG0oXTEtYUxHDbk/view?usp=sharing',
    poster: getMediaAsset('genai-snap-on-veneers'),
    description:
      'High-retention social short debunking viral $19.99 snap-on veneers through anatomical tooth cross-sections and Revive Dental consultation staging—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Antigravity IDE',
      'Google Flow',
      'Adobe Firefly',
      'Kling',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-turkey-teeth',
    code: 'GENAI 08',
    title: 'TURKEY TEETH DEBUNKED',
    subtitle: 'Character-Locked GenAI Short · Restorative Dentistry',
    category: 'GENAI SHORTS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1AKHHqdDjmPAwEklQ3fZnHs_GhKL-szOL/preview',
    externalUrl:
      'https://drive.google.com/file/d/1AKHHqdDjmPAwEklQ3fZnHs_GhKL-szOL/view?usp=sharing',
    poster: getMediaAsset('genai-turkey-teeth'),
    description:
      'Clinical awareness reel pairing shaved-tooth macro comparisons with locked character continuity across operatory and clinic finale shots—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Antigravity IDE',
      'Google Flow',
      'Kling',
      'ElevenLabs',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-genai-cracked-tooth',
    code: 'GENAI 09',
    title: 'CRACKED TOOTH SYNDROME // CHEWING SHOCK',
    subtitle: 'Character-Locked GenAI Short · Endodontic Macro',
    category: 'GENAI SHORTS',
    aspect: '9:16',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1OK2CQY73EfTFlmeuQVGi8cFwes01_pK2/preview',
    externalUrl:
      'https://drive.google.com/file/d/1OK2CQY73EfTFlmeuQVGi8cFwes01_pK2/view?usp=sharing',
    poster: getMediaAsset('genai-cracked-tooth'),
    description:
      'Dinner-table character narrative transitioning into translucent molar fracture cutaways, bite-test lighting, and radiograph diagnostics—stitched, enhanced, and directed in Adobe After Effects & Premiere Pro 2027.',
    tools: [
      'Antigravity IDE',
      'Google Flow',
      'Adobe Firefly',
      'Kling',
      'Adobe After Effects 2027',
      'Adobe Premiere Pro 2027',
    ],
    circa: '2026',
  },
  {
    id: 'reel-autocaption-saas',
    code: 'REEL 10',
    title: 'AUTOCAPTION // SAAS LAUNCH REEL',
    subtitle: '60fps Programmatic Motion Graphics Launch Cut',
    category: 'SOFTWARE DEMO',
    aspect: '16:9',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1twv7lazpf_BET9NIv8qnWvOg_QpEmIzd/preview',
    externalUrl:
      'https://drive.google.com/file/d/1twv7lazpf_BET9NIv8qnWvOg_QpEmIzd/view?usp=sharing',
    poster: getMediaAsset('software-autocaption'),
    description:
      '60fps SaaS launch showcase rendered deterministically through AutoCaption Studio with frame-synced kinetic typography and beat-matched transitions.',
    tools: ['AutoCaption Studio', 'HyperFrames', 'Remotion 4', '60fps'],
    circa: '2026',
  },
  {
    id: 'reel-autocaption-motion',
    code: 'REEL 11',
    title: 'AUTOCAPTION // WORDS IN MOTION',
    subtitle: '60fps Kinetic Typography & Beat-Synced Cadence',
    category: 'SOFTWARE DEMO',
    aspect: '16:9',
    sourceType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1cInVjDc3I3IPE80QCblIMYci48Aaranm/preview',
    externalUrl:
      'https://drive.google.com/file/d/1cInVjDc3I3IPE80QCblIMYci48Aaranm/view?usp=sharing',
    poster: getMediaAsset('software-autocaption'),
    description:
      'High-contrast 60fps kinetic caption showcase demonstrating programmatic React typography, RMS energy cadence, and zero-drift MP4 export parity.',
    tools: ['AutoCaption Studio', 'React', 'Faster-Whisper', '60fps'],
    circa: '2026',
  },
];

export function getReelById(id: string | null): MotionReel | null {
  if (!id) return null;
  return MOTION_REELS.find((reel) => reel.id === id) ?? null;
}

export function buildReelPreviewPayload(reel: MotionReel): VideoPreviewPayload | null {
  if (reel.sourceType === 'slot') return null;

  const videoUrl =
    reel.previewVideoUrl ??
    (reel.sourceType === 'gdrive'
      ? resolvePublicAsset(`/media/reel-previews/${reel.id}.mp4`)
      : undefined);

  if (!videoUrl) return null;

  return {
    kind: 'video',
    id: `video-${reel.id}`,
    code: reel.code,
    title: reel.title,
    aspect: reel.aspect,
    videoUrl,
    posterUrl: reel.poster?.sources.w480 ?? reel.poster?.sources.w960,
  };
}
