/** Touches d'un clavier : une touche noire suit les blanches Do, Ré, Fa, Sol et La. */
export const hasBlackKey = (i: number) => [0, 1, 3, 4, 5].includes(i % 7);
