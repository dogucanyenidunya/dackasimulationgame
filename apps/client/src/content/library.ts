// The library (Kütüphane) as a walkable room: rows of bookshelves on the west side, reading tables on the east, and the
// librarian's desk by the door, where Nermin Hanım lends the books.
import { RT } from './dormroom';
import { DINING_OX, DINING_W } from './dining';

export const LIB_W = 22;
export const LIB_H = 13;
export const LIB_OX = DINING_OX + DINING_W + 80;

/** the rows of shelves (room tiles): [x from, x to, y] */
export const STACKS: Array<[number, number, number]> = [[2, 7, 4], [2, 7, 7], [2, 7, 10]];
/** reading tables (their left tile; each is two wide), with a chair above and below each half */
export const READING_TABLES: Array<[number, number]> = [[12, 4], [16, 4], [12, 8], [16, 8]];
/** the librarian's desk (tiles) and where she sits behind it */
export const LIB_DESK: Array<[number, number]> = [[10, 9], [11, 9]];
export const LIBRARIAN_AT: [number, number] = [10.95, 8.75];
export const LIB_EXIT: Array<[number, number]> = [[10, 12], [11, 12]];
/** where you appear when you come in */
export const LIB_SPAWN: [number, number] = [11, 11.2];

export function buildLibrary(): number[][] {
  const m: number[][] = [];
  for (let y = 0; y < LIB_H; y++) {
    const row: number[] = [];
    for (let x = 0; x < LIB_W; x++) {
      const edge = x === 0 || x === LIB_W - 1 || y === LIB_H - 1;
      row.push(y === 0 ? RT.WALL : y === 1 ? RT.WALL_BASE : edge ? RT.WALL : RT.FLOOR);
    }
    m.push(row);
  }
  const set = (x: number, y: number, t: number) => { m[y][x] = t; };
  // the north wall: shelves along the stacks' end, windows over the reading tables
  for (let x = 1; x <= 8; x++) set(x, 2, RT.SHELF);
  for (const x of [12, 13, 16, 17, 20]) set(x, 0, RT.WINDOW);
  for (const [x0, x1, y] of STACKS) for (let x = x0; x <= x1; x++) set(x, y, RT.SHELF);
  for (const [x, y] of READING_TABLES) { set(x, y, RT.TABLE_L); set(x + 1, y, RT.TABLE_R); }
  // a rug in the reading corner
  for (let x = 11; x <= 18; x++) for (const y of [6]) set(x, y, RT.RUG);
  for (const [x, y] of LIB_DESK) set(x, y, RT.DESK);
  for (const [x, y] of LIB_EXIT) set(x, y, RT.DOOR);
  return m;
}
