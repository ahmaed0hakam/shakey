import { PlanetConfig } from '../interfaces/planet.interface';

export const DEFAULT_ACCENT = '#74cdd3';

export const PLANET_CONFIGS: Record<string, PlanetConfig> = {
  moon: {
    name: 'Moon',
    radius: 5,
    texturePath: 'assets/images/moon.jpg',
    textures: ['assets/images/moon-2k.jpg', 'assets/images/moon-4k.jpg'],
    recordsPath: 'assets/images/quakes',
    quakeCause: 'Impact',
    accent: '#74cdd3',
    atmosphere: false,
    gravity: 0.165,
    temperature: -233
  },
  mars: {
    name: 'Mars',
    radius: 5,
    texturePath: 'assets/images/mars.jpg',
    textures: ['assets/images/mars-2k.jpg', 'assets/images/mars-4k.jpg'],
    recordsPath: 'assets/images/mars',
    accent: '#ff8657',
    atmosphere: true,
    gravity: 0.38,
    temperature: -63
  },
};

export const THREE_JS_CONFIG = {
  CAMERA: { FOV: 45, NEAR: 0.1, FAR: 1000 },
  // Distances are multiples of the planet radius. FIT leaves a margin around the globe.
  FIT: 1.18,
  MIN_DISTANCE: 1.6,
  FOCUS_DISTANCE: 0.92,
  MARKER: { SIZE: 0.42, SELECTED_SIZE: 0.68, COLOR: '#ff3b30' },
  LIGHTING: { AMBIENT: 0.9, KEY: 2.6 },
  // Finger-sized hit area around a marker, in CSS pixels.
  TAP_RADIUS: 28
};

// API endpoints are now relative - interceptor handles the base URL
export const API_ENDPOINTS = {
  QUAKES: '/quakes',
  PLANET_INFO: '/info'
};

export const RESPONSIVE_BREAKPOINTS = {
  MOBILE: 768,
  TABLET: 1024,
  DESKTOP: 1200
}; 