// The inside of your dorm: you come in to a hall (hol) running north from the door, with the two payphones in its corner by
// the door, a TV corner and a row of computers at its far end. Halfway up, an opening on the left leads to the study room
// (etüt), with tables for four, and one on the right to the sleeping room: three narrow bays of six beds with a folding
// screen between each two, the beds against the bay's walls (or screens), feet to feet across the aisle. It lives in the same world as the campus,
// placed to the right of the campus map.
import { MAP_W, T } from './campus';

export const ROOM_W = 41;
export const ROOM_H = 14;
/** world-tile offset of the room (to the right of the campus map) */
export const ROOM_OX = MAP_W + 80; // far from the campus so a centred room never shows anything else

/** interior tile ids continue after the campus tiles (36+ come after the campus's own 33–35) */
export const RT = {
  FLOOR: 17, WALL: 18, WALL_BASE: 19, BOARD: 20, WINDOW: 21, DESK: 22, RUG: 23, BED: 24, LOCKER: 25, SHELF: 26, DOOR: 27, TV: 28,
  TABLE_L: 36, TABLE_R: 37, SCREEN: 38, SOFA: 39, PC: 40,
} as const;
export const ROOM_SOLID = [RT.WALL, RT.WALL_BASE, RT.BOARD, RT.WINDOW, RT.DESK, RT.BED, RT.LOCKER, RT.SHELF, RT.DOOR, RT.TV, RT.TABLE_L, RT.TABLE_R, RT.SCREEN, RT.SOFA, RT.PC];
export const TILE_COUNT = 41;

/** study tables (room tiles of their left half): each is two tiles wide, two chairs on either long side */
export const TABLES: Array<[number, number]> = [];
for (const y of [5, 9]) for (const x of [2, 7, 12]) TABLES.push([x, y]);
/** a chair at a study table: the tile you sit on, and which way you face (up = the chair is below the table) */
export interface Seat { x: number; y: number; face: 'up' | 'down' }
/** your place: the right-hand chair on the near side of the middle table by the door */
export const MY_DESK: [number, number] = [8, 9];
/** every chair, nearest to yours first (your classmates fill the ones around you) */
export const SEATS: Seat[] = TABLES.flatMap(([x, y]) => [x, x + 1].flatMap((sx) => [{ x: sx, y: y + 1, face: 'up' as const }, { x: sx, y: y - 1, face: 'down' as const }]))
  .filter((s) => !(s.x === MY_DESK[0] && s.y === MY_DESK[1] + 1))
  .sort((a, b) => Math.hypot(a.x - MY_DESK[0], a.y - MY_DESK[1] - 1) - Math.hypot(b.x - MY_DESK[0], b.y - MY_DESK[1] - 1));

/** the folding screens between the bays (room tile x); they stop short of the lockers so you can walk round them */
export const SCREENS_X = [30, 35];
export const SCREEN_Y: [number, number] = [2, 10];
/** three bays of six, four tiles wide: a column of three beds against each side and a two-tile aisle between them;
 *  yours (west) nearest the study room */
const BAYS = [26, 31, 36];
export const BEDS: Array<[number, number]> = [];
for (const bx of BAYS) for (const y of [3, 6, 9]) for (const x of [bx, bx + 3]) BEDS.push([x, y]);
/** the beds in a bay face each other across its aisle, feet to feet, their heads against the wall or the screen
 *  behind them: the west column's pillows are on the west (−1), the east column's on the east (1) */
export const bedHead = (x: number): -1 | 1 => (BAYS.includes(x) ? -1 : 1);
/** a bed against a screen is drawn pushed up to it (the screen stands in the middle of its tile), in tiles */
export const bedShift = (x: number): number => (SCREENS_X.includes(x + bedHead(x)) ? bedHead(x) * 5 / 32 : 0);
export const MY_BED: [number, number] = [26, 3];
export const MY_LOCKER: [number, number] = [27, 12];
/** the hall between the study room (west) and the sleeping room (east): its tiles, and the walls on either side */
export const HALL_X: [number, number] = [19, 24];
export const STUDY_WALL = 18;
export const SLEEP_WALL = 25;
/** the openings off the hall, halfway up it: west to the study room, east to the sleeping room */
export const HALL_OPENING: [number, number] = [6, 7];
/** the TV at the hall's far end, on its west side; the sofa in front of it faces it (north), its back to the hall */
export const TV_SPOT: [number, number] = [20, 2];
export const SOFA_X: [number, number] = [19, 21];
export const SOFA_Y = 4;
/** the computers along the far wall on the hall's east side (desk tiles); you sit on the chair below each */
export const PCS: Array<[number, number]> = [[22, 2], [23, 2], [24, 2]];
/** the two payphones on the wall left of the door, in the hall's south-west corner (wall tiles; used from the floor above) */
export const PHONES: Array<[number, number]> = [[19, 13], [20, 13]];
/** where the ones queueing for the payphones stand: the first two on the phones, the rest waiting behind (room tiles) */
export const PHONE_QUEUE: Array<[number, number]> = [[19.5, 12.4], [20.5, 12.4], [19.5, 11.4], [20.5, 11.4], [19.5, 10.5]];
export const EXIT: Array<[number, number]> = [[21, 13], [22, 13]];
/** where you appear when you come in: just inside the door, in the hall */
export const ROOM_SPAWN: [number, number] = [22, 12.2];
/** the duty teacher walks the aisles between the tables, then across the hall and up and down the bays (every leg is a
 *  straight, clear line) */
export const BELLETMEN_ROUTE: Array<[number, number]> = [
  [10.5, 3.2], [10.5, 11.5], [5.5, 11.5], [5.5, 3.2], [15.5, 3.2], [15.5, 7.5], [28, 7.5], [28, 11.3],
  [33, 11.3], [33, 3.4], [33, 11.3], [38, 11.3], [38, 3.4], [38, 11.3], [28, 11.3], [28, 7.5], [15.5, 7.5], [15.5, 3.2],
];

export function buildRoom(): number[][] {
  const m: number[][] = [];
  for (let y = 0; y < ROOM_H; y++) {
    const row: number[] = [];
    for (let x = 0; x < ROOM_W; x++) {
      const edge = x === 0 || x === ROOM_W - 1 || y === ROOM_H - 1;
      row.push(y === 0 ? RT.WALL : y === 1 ? RT.WALL_BASE : edge ? RT.WALL : RT.FLOOR);
    }
    m.push(row);
  }
  const set = (x: number, y: number, t: number) => { m[y][x] = t; };
  // front wall: blackboard and windows (the study room's and the bays' aisles')
  for (let x = 7; x <= 12; x++) { set(x, 0, RT.BOARD); set(x, 1, RT.BOARD); }
  for (const x of [2, 3, 15, 16, 27, 28, 32, 33, 37, 38]) set(x, 0, RT.WINDOW);
  // the hall's two walls, each with its opening halfway up
  for (const wx of [STUDY_WALL, SLEEP_WALL]) for (let y = 2; y < ROOM_H - 1; y++) if (!HALL_OPENING.includes(y)) set(wx, y, RT.WALL);
  // the study room: teacher's desk, the study tables, bookshelves
  set(9, 2, RT.DESK); set(10, 2, RT.DESK);
  for (const [x, y] of TABLES) { set(x, y, RT.TABLE_L); set(x + 1, y, RT.TABLE_R); }
  set(1, 2, RT.SHELF); set(1, 3, RT.SHELF); set(17, 2, RT.SHELF); set(1, 11, RT.SHELF); set(1, 12, RT.SHELF);
  // the hall's far end: the TV corner (on a rug, the sofa facing it) and the computers
  for (let x = SOFA_X[0]; x <= SOFA_X[1]; x++) for (let y = 2; y <= 3; y++) set(x, y, RT.RUG);
  set(TV_SPOT[0], TV_SPOT[1], RT.TV);
  for (let x = SOFA_X[0]; x <= SOFA_X[1]; x++) set(x, SOFA_Y, RT.SOFA);
  for (const [x, y] of PCS) set(x, y, RT.PC);
  // sleeping room: three bays, a folding screen between each two, lockers along the back
  for (const [x, y] of BEDS) set(x, y, RT.BED);
  for (const sx of SCREENS_X) for (let y = SCREEN_Y[0]; y <= SCREEN_Y[1]; y++) set(sx, y, RT.SCREEN);
  for (let x = SLEEP_WALL + 1; x <= ROOM_W - 2; x++) set(x, 12, RT.LOCKER);
  for (const [x, y] of EXIT) set(x, y, RT.DOOR);
  void T;
  return m;
}

/** Cemil Emmi's spot inside the boys' dorm: in the hall, by the door (room tiles) */
export const CEMIL_IN: [number, number] = [23.6, 12.2];
