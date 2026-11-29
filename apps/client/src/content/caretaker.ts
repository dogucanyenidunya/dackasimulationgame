// The dorm caretaker: Cemil Emmi in the boys' dorm, Cici Anne in the girls'. You only ever meet your own dorm's, so the
// texts that name them (missions, the sweets in your pocket) follow the player's gender, set once the game starts.
import type { Text } from '../i18n';

let girls = false;
/** the player's dorm decides which caretaker the game is about */
export function setCaretaker(girl: boolean) { girls = girl; }
export const isCici = () => girls;

/** the caretaker's name */
export const caretakerName = () => (girls ? 'Cici Anne' : 'Cemil Emmi');
/** their dorm (a location id) */
export const caretakerDorm = () => (girls ? 'kiz_yurdu' : 'erkek_yurdu');
/** the name in the Turkish genitive / dative ("Cemil Emmi'nin", "Cici Anne'ye") */
export const caretakerOf = () => (girls ? "Cici Anne'nin" : "Cemil Emmi'nin");
export const caretakerTo = () => (girls ? "Cici Anne'ye" : "Cemil Emmi'ye");

/** a text that reads differently for the two: the boys' version, then the girls' */
export const byDorm = (boys: Text, girl: Text): Text => (girls ? girl : boys);
