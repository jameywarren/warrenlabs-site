// EVERY PICTURE SLOT ON THE NEW PAGES. When a picture is ready, drop it in public/home/ and fill in `src`.
// While `src` is empty the page shows a marked placeholder. With DRAFT off, an empty slot is left out entirely,
// so an unfinished picture can never reach the live site.
export const DRAFT = false;

export const PICTURES = {
  bench: { src: '', alt: 'The headphone lying on a wooden bench beside its loose parts', ratio: '4/3', shot: 2, wants: 'Lying on the bench, posts toward the table, loose parts beside it' },
  worn: { src: '', alt: 'The headphone worn, seen from the side', ratio: '4/5', shot: 3, wants: 'On a person, side view, posts toward the back of the head' },
  grille: { src: '', alt: 'Close view of the slatted walnut back', ratio: '4/5', shot: 4, wants: 'Close on the slats and the wood grain, pale background' },
  inside: { src: '', alt: 'The inside of the cup with the driver and its ring', ratio: '4/3', shot: 5, wants: 'Inside the cup: the driver, its ring and the screws' },
};
