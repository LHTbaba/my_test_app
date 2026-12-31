export const SIZE = 4;

export function emptyBoard() {
	const b = [];
	for (let r = 0; r < SIZE; r++) {
		const row = [];
		for (let c = 0; c < SIZE; c++) row.push(0);
		b.push(row);
	}
	return b;
}

export function cloneBoard(board) {
	return board.map(row => row.slice());
}

export function addRandomTile(board, rng) {
	const rand = rng || Math.random;
	const empties = [];
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE; c++) {
			if (board[r][c] === 0) empties.push([r, c]);
		}
	}
	if (!empties.length) return { board, added: false };
	const pos = empties[Math.floor(rand() * empties.length)];
	const next = cloneBoard(board);
	next[pos[0]][pos[1]] = rand() < 0.9 ? 2 : 4;
	return { board: next, added: true, pos };
}

function slideLine(line) {
	const vals = line.filter(v => v !== 0);
	const result = [];
	let gained = 0;
	for (let i = 0; i < vals.length; i++) {
		if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
			const merged = vals[i] * 2;
			result.push(merged);
			gained += merged;
			i++;
		} else {
			result.push(vals[i]);
		}
	}
	while (result.length < SIZE) result.push(0);
	return { line: result, gained };
}

export function move(board, dir) {
	const next = emptyBoard();
	let moved = false;
	let gained = 0;
	if (dir === 'left' || dir === 'right') {
		for (let r = 0; r < SIZE; r++) {
			const line = board[r].slice();
			if (dir === 'right') line.reverse();
			const res = slideLine(line);
			const finalLine = dir === 'right' ? res.line.slice().reverse() : res.line;
			gained += res.gained;
			next[r] = finalLine;
			for (let c = 0; c < SIZE; c++) {
				if (finalLine[c] !== board[r][c]) moved = true;
			}
		}
	} else {
		for (let c = 0; c < SIZE; c++) {
			const line = [];
			for (let r = 0; r < SIZE; r++) line.push(board[r][c]);
			if (dir === 'down') line.reverse();
			const res = slideLine(line);
			const finalCol = dir === 'down' ? res.line.slice().reverse() : res.line;
			gained += res.gained;
			for (let r = 0; r < SIZE; r++) {
				next[r][c] = finalCol[r];
				if (finalCol[r] !== board[r][c]) moved = true;
			}
		}
	}
	return { board: next, moved, gained };
}

export function hasWon(board) {
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE; c++) {
			if (board[r][c] >= 2048) return true;
		}
	}
	return false;
}

export function canMove(board) {
	for (let r = 0; r < SIZE; r++) {
		for (let c = 0; c < SIZE; c++) {
			if (board[r][c] === 0) return true;
			if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
			if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
		}
	}
	return false;
}
