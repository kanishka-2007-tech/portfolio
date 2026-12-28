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
    code: 'HALL I',
    name: 'The Great Entrance',
    shortName: 'Entrance Hall',
    subtitle: 'Candlelit courtyard archway & crest',
    coordinates: 'GROUND FLOOR · NORTH WING',
    z: 0,
    skyHex: '#0b0e18',
    accentHex: '#f0c975',
    secondaryHex: '#dce6ff',
    mapX: 48,
    mapY: 196,
    mapW: 112,
    mapH: 92
  },
  {
    id: 'technical-arsenal',
    numeral: '02',
    code: 'HALL II',
    name: 'Potions & Charms',
    shortName: 'Charms Study',
    subtitle: 'Emerald-lit corridor of instruments & spells',
    coordinates: 'DUNGEON WING · EAST ARCH',
    z: -100,
    skyHex: '#071412',
    accentHex: '#5fd49d',
    secondaryHex: '#bfe6cf',
    mapX: 186,
    mapY: 96,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'work',
    numeral: '03',
    code: 'HALL III',
    name: 'The Grand Gallery',
    shortName: 'Grand Gallery',
    subtitle: 'Sapphire stained-glass hall of moving portraits',
    coordinates: 'SECOND FLOOR · WEST WING',
    z: -200,
    skyHex: '#081020',
    accentHex: '#7db8ff',
    secondaryHex: '#d5e4ff',
    mapX: 334,
    mapY: 196,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'experience',
    numeral: '04',
    code: 'HALL IV',
    name: 'Chronicle Hall',
    shortName: 'Chronicle Hall',
    subtitle: 'Torchlit hearth gallery of achievements',
    coordinates: 'THIRD FLOOR · MAIN GALLERY',
    z: -300,
    skyHex: '#180e0a',
    accentHex: '#f29e5a',
    secondaryHex: '#ffd996',
    mapX: 482,
    mapY: 96,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'hackathons',
    numeral: '05',
    code: 'HALL V',
    name: 'The Duelling Arena',
    shortName: 'Duelling Arena',
    subtitle: 'Arcane vaulted chamber of challenges',
    coordinates: 'FOURTH FLOOR · ARCANE WING',
    z: -400,
    skyHex: '#120b1f',
    accentHex: '#c996ff',
    secondaryHex: '#f5c76b',
    mapX: 482,
    mapY: 296,
    mapW: 122,
    mapH: 92
  },
  {
    id: 'contact',
    numeral: '06',
    code: 'HALL VI',
    name: 'The Owlery Tower',
    shortName: 'Owlery Tower',
    subtitle: 'Golden dusk belfry & crimson wax seal',
    coordinates: 'WEST TOWER · SUMMIT',
    z: -500,
    skyHex: '#1a120d',
    accentHex: '#ffbf75',
    secondaryHex: '#f7e4b5',
    mapX: 256,
    mapY: 314,
    mapW: 138,
    mapH: 92
  }
];
