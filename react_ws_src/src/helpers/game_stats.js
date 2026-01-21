/**
 * Game Statistics Helper
 * Tracks wins, losses, and draws with localStorage persistence
 */

const STORAGE_KEY = 'ttt_game_stats'

//	------------------------	------------------------	------------------------

const game_stats = {
	wins: 0,
	losses: 0,
	draws: 0,
	games_played: 0,
	history: [],
	difficulty_stats: {
		easy: { wins: 0, losses: 0, draws: 0, games: 0 },
		medium: { wins: 0, losses: 0, draws: 0, games: 0 },
		hard: { wins: 0, losses: 0, draws: 0, games: 0 }
	}
}

//	------------------------	------------------------	------------------------

const load_from_storage = function () {

	try {
		const stored = localStorage.getItem(STORAGE_KEY)
		if (stored) {
			const parsed = JSON.parse(stored)
			game_stats.wins = parsed.wins || 0
			game_stats.losses = parsed.losses || 0
			game_stats.draws = parsed.draws || 0
			game_stats.games_played = parsed.games_played || 0
			game_stats.history = parsed.history || []

			// Load difficulty stats with fallback for older saves
			if (parsed.difficulty_stats) {
				game_stats.difficulty_stats = parsed.difficulty_stats
			}
		}
	} catch (e) {
		console.warn('Failed to load stats from localStorage:', e)
	}

}

//	------------------------	------------------------	------------------------

const save_to_storage = function () {

	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({
			wins: game_stats.wins,
			losses: game_stats.losses,
			draws: game_stats.draws,
			games_played: game_stats.games_played,
			history: game_stats.history,
			difficulty_stats: game_stats.difficulty_stats
		}))
	} catch (e) {
		console.warn('Failed to save stats to localStorage:', e)
	}

}

//	------------------------	------------------------	------------------------

const record_game = function (result, game_type, difficulty, moves_count) {

	game_stats.games_played++

	switch (result) {
		case 'win':
			game_stats.wins++
			break
		case 'loss':
			game_stats.losses++
			break
		case 'draw':
			game_stats.draws++
			break
	}

	// Track difficulty-specific stats for computer games
	if (game_type !== 'live' && difficulty && game_stats.difficulty_stats[difficulty]) {
		game_stats.difficulty_stats[difficulty].games++
		switch (result) {
			case 'win':
				game_stats.difficulty_stats[difficulty].wins++
				break
			case 'loss':
				game_stats.difficulty_stats[difficulty].losses++
				break
			case 'draw':
				game_stats.difficulty_stats[difficulty].draws++
				break
		}
	}

	// Add to history
	game_stats.history.push({
		result: result,
		game_type: game_type,
		difficulty: difficulty || null,
		moves_count: moves_count,
		timestamp: new Date().toISOString()
	})

	// Keep only last 50 games in history
	if (game_stats.history.length > 50) {
		game_stats.history.shift()
	}

	save_to_storage()

}

//	------------------------	------------------------	------------------------

const get_stats = function () {

	return {
		wins: game_stats.wins,
		losses: game_stats.losses,
		draws: game_stats.draws,
		games_played: game_stats.games_played,
		win_rate: game_stats.games_played > 0
			? Math.round((game_stats.wins / game_stats.games_played) * 100)
			: 0
	}

}

//	------------------------	------------------------	------------------------

const get_difficulty_stats = function () {

	const result = {}

	var difficulties = ['easy', 'medium', 'hard']
	for (var i = 0; i < difficulties.length; i++) {
		var diff = difficulties[i]
		var stats = game_stats.difficulty_stats[diff]
		result[diff] = {
			wins: stats.wins,
			losses: stats.losses,
			draws: stats.draws,
			games: stats.games,
			win_rate: stats.games > 0
				? Math.round((stats.wins / stats.games) * 100)
				: 0
		}
	}

	return result

}

//	------------------------	------------------------	------------------------

const get_history = function () {

	return game_stats.history.slice().reverse() // Return newest first

}

//	------------------------	------------------------	------------------------

const reset_stats = function () {

	game_stats.wins = 0
	game_stats.losses = 0
	game_stats.draws = 0
	game_stats.games_played = 0
	game_stats.history = []
	game_stats.difficulty_stats = {
		easy: { wins: 0, losses: 0, draws: 0, games: 0 },
		medium: { wins: 0, losses: 0, draws: 0, games: 0 },
		hard: { wins: 0, losses: 0, draws: 0, games: 0 }
	}

	// Clear localStorage
	try {
		localStorage.removeItem(STORAGE_KEY)
	} catch (e) {
		console.warn('Failed to clear stats from localStorage:', e)
	}

}

//	------------------------	------------------------	------------------------

const get_streak = function () {

	if (game_stats.history.length === 0) return { type: null, count: 0 }

	const last_result = game_stats.history[game_stats.history.length - 1].result
	let count = 0

	for (let i = game_stats.history.length - 1; i >= 0; i--) {
		if (game_stats.history[i].result === last_result) {
			count++
		} else {
			break
		}
	}

	return { type: last_result, count: count }

}

//	------------------------	------------------------	------------------------

// Load stats from localStorage on module init
load_from_storage()

//	------------------------	------------------------	------------------------

export { record_game, get_stats, get_difficulty_stats, get_history, reset_stats, get_streak }
