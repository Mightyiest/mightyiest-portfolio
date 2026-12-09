import { getMediaAsset, type MediaAsset } from './gallery';
import { resolvePublicAsset } from '../utils/publicAsset';

export interface CollaboratorPreviewSlide {
  hash: string;
  label: string;
  imageUrl: string;
  aspectRatio: number;
  alt: string;
}

export interface CollaboratorPortfolioPreview {
  url: string;
  domainLabel: string;
  slides: CollaboratorPreviewSlide[];
}

export interface CollaboratorLink {
  label: string;
  url: string;
}

export interface Collaborator {
  id: string;
  code: string;
  name: string;
  role: string;
  credential?: string;
  bio: string;
  specialties: string[];
  portrait: MediaAsset;
  isUnrevealedPortrait?: boolean;
  portfolioUrl?: string;
  portfolioPreview?: CollaboratorPortfolioPreview;
  inquiryStarter: string;
  links?: CollaboratorLink[];
}

export const COLLABORATORS: Collaborator[] = [
  {
    id: 'thalia',
    code: '01 // COLLABORATOR',
    name: 'Thalia',
    role: 'Web Designer & Developer · Technical Virtual Assistant',
    credential: 'B.S. Computer Science',
    bio: 'Web designer, developer, and technical virtual assistant specializing in WordPress, Elementor, and Wix ecosystems—from responsive CMS architecture and custom Velo interactions to workflow automations and ongoing technical operations for client engagements.',
    specialties: [
      'WordPress',
      'Elementor',
      'Wix CMS',
      'Wix Velo',
      'Automations',
      'Technical VA',
    ],
    portrait: getMediaAsset('collaborator-thalia'),
    isUnrevealedPortrait: false,
    portfolioUrl: 'https://thalia-portfolio.netlify.app/',
    portfolioPreview: {
      url: 'https://thalia-portfolio.netlify.app/',
      domainLabel: 'THALIA-PORTFOLIO.NETLIFY.APP',
      slides: [
        {
          hash: '#featured',
          label: '#FEATURED',
          imageUrl: resolvePublicAsset('/media/preview-thalia-featured-1.webp'),
          aspectRatio: 1.6,
          alt: 'Thalia Portfolio — Featured work section featuring Azzurri Properties',
        },
        {
          hash: '#featured',
          label: '#FEATURED',
          imageUrl: resolvePublicAsset('/media/preview-thalia-featured-2.webp'),
          aspectRatio: 1.6,
          alt: 'Thalia Portfolio — Featured work section featuring WJO Property',
        },
        {
          hash: '#creative',
          label: '#CREATIVE',
          imageUrl: resolvePublicAsset('/media/preview-thalia-creative.webp'),
          aspectRatio: 1.6,
          alt: 'Thalia Portfolio — Ads and motion showcase',
        },
        {
          hash: '#work',
          label: '#WORK',
          imageUrl: resolvePublicAsset('/media/preview-thalia-work.webp'),
          aspectRatio: 1.6,
          alt: 'Thalia Portfolio — Complete 21-project archive',
        },
      ],
    },
    inquiryStarter:
      'Interested in collaborating with Thalia (WordPress / Elementor / Wix / Technical VA): ',
  },
];
