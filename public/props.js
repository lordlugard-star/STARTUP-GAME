// Picks each piece of furniture from the art set (art/art.js) or from the extras.
import { makeProp as art, spotWorld } from './art/art.js';
import { makeBasic, makeSign } from './props-basic.js';
const PICK = {
  desk: ['starterDesk'],
  desk2: ['desk'],
  bed: ['bed', { color: '#2f9c95' }],
  bed2: ['bed', { color: '#e8492f' }],
  woodDoor: ['door', { color: '#8a5230' }],
  liftDoor: ['door', { color: '#b98a4a' }],
  darkChair: ['chair', { color: '#2f323d' }],
  coffee2: ['coffee'],
  arcade2: ['arcade'],
};
export const makeProp = n => (PICK[n] ? art(...PICK[n]) : makeBasic(n) || art(n));
export { spotWorld, makeSign };
export { makePerson } from './art/art.js';
