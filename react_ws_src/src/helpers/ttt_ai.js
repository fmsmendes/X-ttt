import rand_arr_elem from './rand_arr_elem'

/**
 * Tic Tac Toe AI Helper
 * Supports three difficulty levels: easy, medium, hard (unbeatable)
 */

const win_sets = [
	['c1', 'c2', 'c3'],
	['c4', 'c5', 'c6'],
	['c7', 'c8', 'c9'],

	['c1', 'c4', 'c7'],
	['c2', 'c5', 'c8'],
	['c3', 'c6', 'c9'],

	['c1', 'c5', 'c9'],
	['c3', 'c5', 'c7']
]

//	------------------------	------------------------	------------------------

const get_empty_cells = function (cell_vals) {

	let empty_cells = []

	for (let i = 1; i <= 9; i++) 
		!cell_vals['c' + i] && empty_cells.push('c' + i)

	return empty_cells

}

//	------------------------	------------------------	------------------------

const check_winner = function (cell_vals) {

	for (let i = 0; i < win_sets.length; i++) {
		const set = win_sets[i]
		if (cell_vals[set[0]] && 
			cell_vals[set[0]] == cell_vals[set[1]] && 
			cell_vals[set[0]] == cell_vals[set[2]]) {
			return cell_vals[set[0]]
		}
	}

	return null

}

//	------------------------	------------------------	------------------------

const is_board_full = function (cell_vals) {

	return get_empty_cells(cell_vals).length === 0

}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

/**
 * Minimax algorithm with alpha-beta pruning
 * Returns the best score for the current player
 */
const minimax = function (cell_vals, depth, is_maximizing, alpha, beta) {

	const winner = check_winner(cell_vals)

	// Terminal states
	if (winner === 'o') return 10 - depth  // AI wins (prefer faster wins)
	if (winner === 'x') return depth - 10  // Player wins (prefer slower losses)
	if (is_board_full(cell_vals)) return 0 // Draw

	const empty_cells = get_empty_cells(cell_vals)

	if (is_maximizing) {
		// AI's turn (maximize)
		let best_score = -Infinity

		for (let i = 0; i < empty_cells.length; i++) {
			const cell = empty_cells[i]
			cell_vals[cell] = 'o'
			const score = minimax(cell_vals, depth + 1, false, alpha, beta)
			cell_vals[cell] = null
			best_score = Math.max(score, best_score)
			alpha = Math.max(alpha, score)
			if (beta <= alpha) break // Alpha-beta pruning
		}

		return best_score

	} else {
		// Player's turn (minimize)
		let best_score = Infinity

		for (let i = 0; i < empty_cells.length; i++) {
			const cell = empty_cells[i]
			cell_vals[cell] = 'x'
			const score = minimax(cell_vals, depth + 1, true, alpha, beta)
			cell_vals[cell] = null
			best_score = Math.min(score, best_score)
			beta = Math.min(beta, score)
			if (beta <= alpha) break // Alpha-beta pruning
		}

		return best_score

	}

}

//	------------------------	------------------------	------------------------

/**
 * Get the best move using Minimax (Hard difficulty - unbeatable)
 */
const get_best_move = function (cell_vals) {

	let best_score = -Infinity
	let best_move = null
	const empty_cells = get_empty_cells(cell_vals)

	for (let i = 0; i < empty_cells.length; i++) {
		const cell = empty_cells[i]
		cell_vals[cell] = 'o'
		const score = minimax(cell_vals, 0, false, -Infinity, Infinity)
		cell_vals[cell] = null

		if (score > best_score) {
			best_score = score
			best_move = cell
		}
	}

	return best_move

}

//	------------------------	------------------------	------------------------

/**
 * Get a random move (Easy difficulty)
 */
const get_random_move = function (cell_vals) {

	const empty_cells = get_empty_cells(cell_vals)
	return rand_arr_elem(empty_cells)

}

//	------------------------	------------------------	------------------------

/**
 * Get a medium difficulty move
 * - 40% chance to play optimal
 * - 30% chance to block player win
 * - 30% chance to play random
 */
const get_medium_move = function (cell_vals) {

	const rand = Math.random()

	// 40% chance to play optimal
	if (rand < 0.4) {
		return get_best_move(cell_vals)
	}

	// 30% chance to try to block or win
	if (rand < 0.7) {
		// Check if AI can win
		const win_move = find_winning_move(cell_vals, 'o')
		if (win_move) return win_move

		// Check if need to block player
		const block_move = find_winning_move(cell_vals, 'x')
		if (block_move) return block_move
	}

	// Otherwise play random
	return get_random_move(cell_vals)

}

//	------------------------	------------------------	------------------------

/**
 * Find a winning move for the given player
 */
const find_winning_move = function (cell_vals, player) {

	const empty_cells = get_empty_cells(cell_vals)

	for (let i = 0; i < empty_cells.length; i++) {
		const cell = empty_cells[i]
		cell_vals[cell] = player
		const winner = check_winner(cell_vals)
		cell_vals[cell] = null

		if (winner === player) {
			return cell
		}
	}

	return null

}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

/**
 * Main AI function - get move based on difficulty
 * @param {Object} cell_vals - Current board state
 * @param {String} difficulty - 'easy', 'medium', or 'hard'
 * @returns {String} - Cell id (e.g., 'c5')
 */
const ttt_ai_move = function (cell_vals, difficulty) {

	// Clone cell_vals to avoid mutation
	const board = {}
	for (let i = 1; i <= 9; i++) {
		board['c' + i] = cell_vals['c' + i] || null
	}

	switch (difficulty) {
		case 'easy':
			return get_random_move(board)

		case 'medium':
			return get_medium_move(board)

		case 'hard':
		default:
			return get_best_move(board)
	}

}

//	------------------------	------------------------	------------------------

export default ttt_ai_move

export { get_empty_cells, check_winner, is_board_full }
