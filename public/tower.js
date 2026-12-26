// The tower of a home that is high up, seen from the street: a phone on its stand, as high as a house. World.lift shows it
// while you are outside, in place of the home. Its shapes are in public/places/tower.bin.
import { loadDesk } from './desk.js';

export function makeTower(low) {
  const { group, night, dispose } = loadDesk('tower', { low });
  Object.assign(group.userData, { light: night, dispose });
  return group;
}
