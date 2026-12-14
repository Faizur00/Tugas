export const LABIRIN = [
  "###########",
  "#.....#...#",
  "#.###.#.#.#",
  "#.#...#.#.#",
  "#.#.###.#.#",
  "#.#.....#.#",
  "#.#####.#.#",
  "#...#...#.#",
  "###.#.###.#",
  "#.....#..E#",
  "###########"];
export const dinding = (x,z) => LABIRIN[Math.floor(z)]?.[Math.floor(x)] !== '.' && LABIRIN[Math.floor(z)]?.[Math.floor(x)] !== 'E';
