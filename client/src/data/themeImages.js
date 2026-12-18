import { photos } from "./images";

// One photo per thematic area, the same four used on the Home "Our Focus" cards.
// Matched by a word in the area's title, so it works without editing themes.js.
const byKeyword = [
  ["diplomacy", photos.focusDiplomacy],
  ["democracy", photos.focusDemocracy],
  ["climate", photos.focusClimate],
  ["empower", photos.focusEmpowerment],
];

export function themeImage(theme) {
  const title = theme.title.toLowerCase();
  const match = byKeyword.find(([key]) => title.includes(key));
  return match ? match[1] : theme.image;
}
