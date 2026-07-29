import {
  FiDroplet,
  FiWind,
  FiHome,
  FiCoffee,
  FiSun,
  FiTruck,
  FiGrid,
  FiWifi,
  FiMusic,
  FiUmbrella,
  FiStar
} from 'react-icons/fi';
import { GiBarbecue, GiForkKnifeSpoon, GiSofa, GiSwimfins } from 'react-icons/gi';

const RULES = [
  { test: /pool|swim/i, icon: GiSwimfins },
  { test: /ac|air.?condition/i, icon: FiWind },
  { test: /hall|room|bedroom/i, icon: GiSofa },
  { test: /kitchen|cook/i, icon: GiForkKnifeSpoon },
  { test: /bbq|barbe/i, icon: GiBarbecue },
  { test: /lawn|garden|outdoor/i, icon: FiSun },
  { test: /park/i, icon: FiTruck },
  { test: /wash|bath/i, icon: FiDroplet },
  { test: /wifi|internet/i, icon: FiWifi },
  { test: /music|sound|dj/i, icon: FiMusic },
  { test: /shade|umbrella|canopy/i, icon: FiUmbrella },
  { test: /coffee|tea|refresh/i, icon: FiCoffee },
  { test: /house|main/i, icon: FiHome }
];

export function iconForFacility(name = '') {
  const match = RULES.find((r) => r.test.test(name));
  return match ? match.icon : FiStar;
}

export { FiGrid as DefaultFacilityIcon };
