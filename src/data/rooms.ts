export interface CityDistrict {
  id: string;
  numeral: string;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
  coordinates: string;
  z: number;
  skyHex: string;
  accentHex: string;
  secondaryHex: string;
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
}

export const CITY_DISTRICTS: CityDistrict[] = [
  {
    id: 'gate',
    numeral: '01',
    code: 'SECTOR α',
    name: 'Skyline Gate',
    shortName: 'Skyline Gate',
    subtitle: 'Arrival plaza & luminous monoliths',
    coordinates: '35.6762° N · 139.6503° E',
    z: 0,
    skyHex: '#070b16',
    accentHex: '#7ee8ff',
    secondaryHex: '#b4c9ff',
    mapX: 48,
    mapY: 196,
    mapW: 112,
    mapH: 92
  },
  {
    id: 'technical-arsenal',
    numeral: '02',
    code: 'SECTOR β',
    name: 'Forge District',
    shortName: 'Forge District',
    subtitle: 'Crystalline instruments & tech grid',
    coordinates: '35.6895° N · 139.6917° E',
    z: -100,
    skyHex: '#05151a',
    accentHex: '#42f5c5',
    secondaryHex: '#63d2ff',
    mapX: 186,
    mapY: 96,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'work',
    numeral: '03',
    code: 'SECTOR γ',
    name: 'Neo Gallery',
    shortName: 'Neo Gallery',
    subtitle: 'Prism towers & exhibited works',
    coordinates: '35.6580° N · 139.7016° E',
    z: -200,
    skyHex: '#130921',
    accentHex: '#db82ff',
    secondaryHex: '#ff8cc6',
    mapX: 334,
    mapY: 196,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'experience',
    numeral: '04',
    code: 'SECTOR δ',
    name: 'Chronicle Spire',
    shortName: 'Chronicle Spire',
    subtitle: 'Golden megaspire & living timeline',
    coordinates: '35.6812° N · 139.7671° E',
    z: -300,
    skyHex: '#181007',
    accentHex: '#f5be62',
    secondaryHex: '#ffd996',
    mapX: 482,
    mapY: 96,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'hackathons',
    numeral: '05',
    code: 'SECTOR ε',
    name: 'Arena Citadel',
    shortName: 'Arena Citadel',
    subtitle: 'Twin obelisks & hackathon trials',
    coordinates: '35.6295° N · 139.7768° E',
    z: -400,
    skyHex: '#060f26',
    accentHex: '#66adff',
    secondaryHex: '#f5c76b',
    mapX: 482,
    mapY: 296,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'contact',
    numeral: '06',
    code: 'SECTOR Ω',
    name: 'Dawn Observatory',
    shortName: 'Observatory',
    subtitle: 'Twilight horizon & dispatch letter',
    coordinates: '35.6586° N · 139.7454° E',
    z: -500,
    skyHex: '#1a0f1f',
    accentHex: '#ffad85',
    secondaryHex: '#f5d28e',
    mapX: 256,
    mapY: 314,
    mapW: 138,
    mapH: 92
  }
];
