/**
 * Game Analysis Helper
 * Analyzes completed games to find missed winning opportunities
 */

var WIN_SETS = [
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

/**
 * Find all available winning moves for a player given a board state
 * @param {Object} board - Current board state (cell_vals)
 * @param {string} player - 'x' or 'o'
 * @returns {Array} Array of cell IDs that would result in a win
 */
var find_winning_moves = function (board, player) {

	var winning_moves = []

	for (var i = 0; i < WIN_SETS.length; i++) {
		var set = WIN_SETS[i]
		var player_count = 0
		var empty_cell = null

		for (var j = 0; j < set.length; j++) {
			var cell = set[j]
			if (board[cell] === player) {
				player_count++
			} else if (!board[cell]) {
				empty_cell = cell
			}
		}

		// If player has 2 in a row and 1 empty, that empty cell is a winning move
		if (player_count === 2 && empty_cell) {
			// Only add if not already in array (remove duplicates)
			if (winning_moves.indexOf(empty_cell) === -1) {
				winning_moves.push(empty_cell)
			}
		}
	}

	return winning_moves

}

//	------------------------	------------------------	------------------------

/**
 * Analyze a completed game's move history to find missed opportunities
 * @param {Array} move_history - Array of { turn: number, player: 'x'|'o', cell: string, board_before: Object }
 * @param {boolean} player_won - Whether the human player won
 * @returns {Object} { missed_wins: Array, optimal_play: boolean }
 */
var analyze_game = function (move_history, player_won) {

	var missed_wins = []

	// Analyze each of the player's moves (player is 'x')
	for (var i = 0; i < move_history.length; i++) {
		var move = move_history[i]
		if (move.player !== 'x') continue

		// Check if player had a winning move available before this move
		var available_wins = find_winning_moves(move.board_before, 'x')

		if (available_wins.length > 0) {
			// Player had winning move(s) available
			var took_winning_move = available_wins.indexOf(move.cell) !== -1

			if (!took_winning_move) {
				missed_wins.push({
					turn: move.turn,
					cell_played: move.cell,
					winning_cells: available_wins
				})
			}
		}
	}

	return {
		missed_wins: missed_wins,
		optimal_play: missed_wins.length === 0
	}

}

//	------------------------	------------------------	------------------------

/**
 * Get a friendly cell name (e.g., "top-left", "center")
 * @param {string} cell - Cell ID like 'c1', 'c5', etc.
 * @returns {string} Human-readable position name
 */
var get_cell_name = function (cell) {

	var names = {
		c1: 'top-left',
		c2: 'top-center',
		c3: 'top-right',
		c4: 'middle-left',
		c5: 'center',
		c6: 'middle-right',
		c7: 'bottom-left',
		c8: 'bottom-center',
		c9: 'bottom-right'
	}

	return names[cell] || cell

}

//	------------------------	------------------------	------------------------

export { find_winning_moves, analyze_game, get_cell_name }
