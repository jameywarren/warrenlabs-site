// Words and links for the new homepage. Prices, store links and statuses come from the live site's files.
import { APP_STORE, ATTUNE } from '../../data/attune.js';
import { CALIPER, PROOF } from '../../data/apps.js';
import { MEASURE } from '../../data/measure.js';
import nav from '../../data/nav.json';
import { MEASUREMENTS } from '../../data/measurements.js';
import { GRID_HZ } from '../../data/curves.js';
import plugins from '../../../../../web/plugins.json';
export { ATTUNE, APP_STORE, MEASURE };
export const MARK = nav.markPath;
export const FOOTER = [nav.footerLinks[0], { href: '/headphone/', label: 'The headphone' }, { href: '/about/', label: 'About' }, ...nav.footerLinks.slice(1)];
export const ANALYTICS = nav.analytics;
export const NAV = [
  { href: '/headphone/', label: 'Headphone' }, { href: '/caliper/', label: 'Caliper' },
  { href: '/plugins/', label: 'Plugins' }, { href: '/graphs/', label: 'Measurements' }, { href: '/learn/', label: 'Learn' },
];
const soft = (s) => s.toLowerCase().replace(/\b(app store|mac)\b/g, (m) => ({ 'app store': 'App Store', mac: 'Mac' })[m]).replace(/^./, (c) => c.toUpperCase());
const level = plugins.plugins.find((p) => p.slug === 'level');
export const TOOLS = [
  { name: CALIPER.name, href: CALIPER.page, line: 'Measure your own headphones.', where: CALIPER.platforms, price: soft(CALIPER.price) },
  { name: PROOF.name, href: PROOF.page, line: 'Measure your audio gear.', where: PROOF.platforms, price: soft(PROOF.price.split(' · ')[0]) },
  { name: level.name, href: '/plugins/level/', line: 'Correct your headphones inside your DAW.', where: 'Mac plugin', price: '$' + level.price },
  { name: plugins.wholeLab.name, href: '/plugins/', line: `${plugins.wholeLab.members.length} plugins in one install.`, where: 'Mac plugins, public beta', price: '$' + plugins.wholeLab.price },
];
/** The published measurements, straight from the file the live graphs use. */
export const CURVES = { hz: GRID_HZ, cans: MEASUREMENTS.map((m) => ({ id: m.id, brand: m.b, name: m.n, db: m.db })) };
