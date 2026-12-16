// EVERYTHING THAT CHANGES AS THE HEADPHONE MOVES ALONG IS IN THIS FILE. The 3D model is public/home/cup.glb.
// Edit it, run `npm run build`, and the homepage and /headphone/ both update.

/** One plain sentence. Shown at the top of both pages. */
export const STATUS = 'The cup is drawn and the first parts are next.';

/** The stages, in order. state: 'done', 'now' or 'next'. */
export const STAGES = [
  { name: 'Draw the cup', state: 'now', text: 'One cup that takes either back, sized around a 50 mm driver.' },
  { name: 'Print the first pair', state: 'next', text: 'A printed cup comes before anything in walnut.' },
  { name: 'Measure it', state: 'next', text: 'On the same bench as every other headphone on this site.' },
];

/** The build log, newest first. date is YYYY-MM-DD. picture is optional: an id from pictures.js. */
export const LOG = [
  { date: '2026-12-15', title: 'A full ring and four screws', text: 'The ring that holds the driver is now a complete circle, with four screws on the ring and four on the baffle.' },
  { date: '2026-12-15', title: 'One cup, two backs', text: 'The slatted back can come off and a dome can go on, so the same cup can be open or closed.' },
];

/** What isn't settled. Delete a line when it is. An empty list hides the section. */
export const OPEN = [
  'What sits behind the slats: nothing, cloth or a solid sheet.',
  'The headband. Its sizes come after the cup.',
  'The finish on the printed parts.',
];

/**
 * The parts in the pull-apart view, outside to inside. The headline counts this list.
 * The ids match the groups in src/scripts/cup.js. `up: true` puts the label above the part.
 */
export const PARTS = [
  { id: 'back', name: 'Slatted walnut back', line: 'The slots leave the back of the cup open.', closed: { name: 'Walnut dome', line: 'Closes the back of the cup. It fits the same cup as the slatted one.' } },
  { id: 'cup', name: 'Cup', line: 'The housing. The other parts fasten to it.' },
  { id: 'ring', name: 'Clamp ring', line: 'Holds the driver in place by its outer rim, with four screws.' },
  { id: 'driver', name: '50 mm driver', line: 'The speaker. It turns the signal into sound.', up: true },
  { id: 'baffle', name: 'Baffle', line: 'Carries the driver and seals it to the cup.' },
  { id: 'cloth', name: 'Vent cloth', line: 'Covers the small vents beside the driver. Lighter or heavier cloth changes the bass.', up: true, lift: true },
  { id: 'pad', name: 'Sheepskin ear pad', line: 'The part that sits against your head.' },
];

/** What the homepage says as the camera moves in. One short screen each. */
export const CLOSEUPS = {
  ring: { title: 'Four screws hold the driver.', text: 'The ring presses it evenly all the way round.' },
  vents: { title: 'The bass is tuned with cloth.', text: 'It covers the small holes beside the driver.' },
  backs: { title: 'One cup, two backs.', text: '' },
};
