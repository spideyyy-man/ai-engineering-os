/* The map is a grid of square cells. Courses are tiles on it, and the path between them runs along the grid.
   Everything here is in cells, so the map scales with the width of the page. */

type Point = [column: number, row: number];

export interface MapLayout {
    columns: number;
    rows: number;
    /** The top left cell of each course, then of the goal. */
    tiles: Point[];
    /** The cells of the path from each tile to the next. */
    legs: Point[][];
    /** The goal takes the room that is left in its row. */
    goalWidth: number;
}

/** All the cells on straight lines between the corners. */
function walk(corners: Point[]) {
    const cells = [corners[0]];
    for (const [column, row] of corners.slice(1)) {
        let [c, r] = cells[cells.length - 1];
        while (c !== column || r !== row) cells.push([(c += Math.sign(column - c)), (r += Math.sign(row - r))]);
    }
    return cells;
}

const WIDE = { columns: 31, tile: 7, step: 11, pitch: 12, drop: 3 };

/** Three tiles to a row, left to right and then back, with the middle one lower so that the path winds. */
export function wideLayout(courses: number): MapLayout {
    const { columns, tile, step, pitch, drop } = WIDE;
    const at = (i: number) => {
        const line = Math.floor(i / 3);
        const back = line % 2 === 1;
        const slot = back ? 2 - (i % 3) : i % 3;
        return { back, column: 1 + step * slot, row: 1 + pitch * line + (slot === 1 ? drop : 0) };
    };
    const all = Array.from({ length: courses + 1 }, (_, i) => at(i));
    const goal = all[courses];
    const free = 2 - (courses % 3);
    /* A goal as wide as the map has to clear the lower tile above it. */
    if (free === 2) goal.row++;
    const legs = all.slice(0, -1).map(({ back, column, row }, i): Point[] => {
        const next = all[i + 1];
        if (next.back !== back) return walk([[back ? 0 : columns - 1, row + 1], [back ? 0 : columns - 1, next.row + 1]]);
        const [from, way] = back ? [column - 1, -1] : [column + tile, 1];
        return walk([[from, row + 1], [from + way, row + 1], [from + way, next.row + 1], [from + 3 * way, next.row + 1]]);
    });
    return {
        columns,
        rows: goal.row + [12, 9, 8][free],
        tiles: all.map((t, i): Point => [i === courses && t.back ? t.column - step * free : t.column, t.row]),
        legs,
        goalWidth: tile + step * free,
    };
}

const NARROW = { columns: 13, tile: 8, pitch: 11 };

/** One tile to a row, left and right in turn. */
export function narrowLayout(courses: number): MapLayout {
    const { columns, tile, pitch } = NARROW;
    const row = (i: number) => 1 + pitch * i;
    const right = (i: number) => i % 2 === 1;
    return {
        columns,
        rows: row(courses) + 6,
        tiles: Array.from({ length: courses + 1 }, (_, i) => [right(i) && i < courses ? columns - tile : 0, row(i)]),
        legs: Array.from({ length: courses }, (_, i) =>
            walk(right(i) ? [[columns - tile - 1, row(i) + 1], [2, row(i) + 1], [2, row(i + 1) - 1]] : [[tile, row(i) + 1], [columns - 3, row(i) + 1], [columns - 3, row(i + 1) - 1]])
        ),
        goalWidth: columns,
    };
}

/** Spreads the steps of a course along its leg, one to a cell. Where they do not fit, the cells are halved, or cut smaller still. */
export function placeSteps(leg: Point[], steps: number) {
    const parts = Math.ceil((steps - 1) / (leg.length - 1));
    const places = parts * (leg.length - 1) + 1;
    const cells = Array.from({ length: steps }, (_, i): Point => {
        const place = Math.round(((i + 0.5) * places) / steps - 0.5);
        const [[c1, r1], [c2, r2]] = [leg[Math.floor(place / parts)], leg[Math.ceil(place / parts)]];
        const share = (place % parts) / parts;
        return [c1 + (c2 - c1) * share, r1 + (r2 - r1) * share];
    });
    return { cells, size: 0.9 / parts };
}
