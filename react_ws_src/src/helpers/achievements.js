// Achievements System
// Tracks and manages player achievements

var STORAGE_KEY = 'ttt_achievements'

// Achievement definitions
var ACHIEVEMENTS = {
	first_win: {
		id: 'first_win',
		name: 'First Victory',
		description: 'Win your first game',
		icon: 'fa-trophy',
		color: '#f39c12'
	},
	win_streak_3: {
		id: 'win_streak_3',
		name: 'On Fire',
		description: 'Win 3 games in a row',
		icon: 'fa-fire',
		color: '#e74c3c'
	},
	win_streak_5: {
		id: 'win_streak_5',
		name: 'Unstoppable',
		description: 'Win 5 games in a row',
		icon: 'fa-bolt',
		color: '#9b59b6'
	},
	win_streak_10: {
		id: 'win_streak_10',
		name: 'Legendary',
		description: 'Win 10 games in a row',
		icon: 'fa-star',
		color: '#f1c40f'
	},
	beat_easy: {
		id: 'beat_easy',
		name: 'Warm Up',
		description: 'Beat the AI on Easy difficulty',
		icon: 'fa-smile-o',
		color: '#27ae60'
	},
	beat_medium: {
		id: 'beat_medium',
		name: 'Challenger',
		description: 'Beat the AI on Medium difficulty',
		icon: 'fa-shield',
		color: '#3498db'
	},
	beat_hard: {
		id: 'beat_hard',
		name: 'Master Tactician',
		description: 'Beat the Unbeatable AI',
		icon: 'fa-diamond',
		color: '#e74c3c'
	},
	quick_win: {
		id: 'quick_win',
		name: 'Speed Demon',
		description: 'Win a game in 5 moves',
		icon: 'fa-rocket',
		color: '#1abc9c'
	},
	games_10: {
		id: 'games_10',
		name: 'Getting Started',
		description: 'Play 10 games',
		icon: 'fa-gamepad',
		color: '#95a5a6'
	},
	games_50: {
		id: 'games_50',
		name: 'Dedicated Player',
		description: 'Play 50 games',
		icon: 'fa-heart',
		color: '#e91e63'
	},
	games_100: {
		id: 'games_100',
		name: 'Tic Tac Toe Addict',
		description: 'Play 100 games',
		icon: 'fa-diamond',
		color: '#667eea'
	},
	perfect_easy: {
		id: 'perfect_easy',
		name: 'Flawless',
		description: 'Win 10 games on Easy without losing',
		icon: 'fa-check-circle',
		color: '#2ecc71'
	},
	comeback: {
		id: 'comeback',
		name: 'Never Give Up',
		description: 'Win after a 3+ loss streak',
		icon: 'fa-refresh',
		color: '#ff6b6b'
	}
}

// Current unlocked achievements
var unlocked_achievements = {}
var pending_notifications = []

// Load from localStorage
var load_achievements = function () {
	try {
		var saved = localStorage.getItem(STORAGE_KEY)
		if (saved) {
			unlocked_achievements = JSON.parse(saved)
		}
	} catch (e) {
		console.warn('Could not load achievements from localStorage')
	}
}

// Save to localStorage
var save_achievements = function () {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked_achievements))
	} catch (e) {
		console.warn('Could not save achievements to localStorage')
	}
}

// Unlock an achievement
var unlock_achievement = function (achievement_id) {
	if (unlocked_achievements[achievement_id]) {
		return null // Already unlocked
	}

	var achievement = ACHIEVEMENTS[achievement_id]
	if (!achievement) return null

	unlocked_achievements[achievement_id] = {
		unlocked_at: new Date().toISOString()
	}
	save_achievements()

	pending_notifications.push(achievement)
	return achievement
}

// Check and unlock achievements based on game stats
var check_achievements = function (stats, streak, game_result, game_type, difficulty, moves_count) {
	var newly_unlocked = []

	// First win
	if (game_result === 'win' && stats.wins === 1) {
		var a = unlock_achievement('first_win')
		if (a) newly_unlocked.push(a)
	}

	// Win streaks
	if (streak.type === 'win') {
		if (streak.count >= 3) {
			var a = unlock_achievement('win_streak_3')
			if (a) newly_unlocked.push(a)
		}
		if (streak.count >= 5) {
			var a = unlock_achievement('win_streak_5')
			if (a) newly_unlocked.push(a)
		}
		if (streak.count >= 10) {
			var a = unlock_achievement('win_streak_10')
			if (a) newly_unlocked.push(a)
		}
	}

	// Beat AI on different difficulties
	if (game_result === 'win' && game_type === 'comp') {
		if (difficulty === 'easy') {
			var a = unlock_achievement('beat_easy')
			if (a) newly_unlocked.push(a)
		}
		if (difficulty === 'medium') {
			var a = unlock_achievement('beat_medium')
			if (a) newly_unlocked.push(a)
		}
		if (difficulty === 'hard') {
			var a = unlock_achievement('beat_hard')
			if (a) newly_unlocked.push(a)
		}
	}

	// Quick win (5 moves = player made 3 moves to win)
	if (game_result === 'win' && moves_count <= 5) {
		var a = unlock_achievement('quick_win')
		if (a) newly_unlocked.push(a)
	}

	// Games played milestones
	if (stats.games_played >= 10) {
		var a = unlock_achievement('games_10')
		if (a) newly_unlocked.push(a)
	}
	if (stats.games_played >= 50) {
		var a = unlock_achievement('games_50')
		if (a) newly_unlocked.push(a)
	}
	if (stats.games_played >= 100) {
		var a = unlock_achievement('games_100')
		if (a) newly_unlocked.push(a)
	}

	// Comeback - win after 3+ loss streak (check previous streak before this win)
	// This would need tracking of previous streak, simplified for now

	return newly_unlocked
}

// Get all achievements with unlock status
var get_all_achievements = function () {
	var result = []
	for (var id in ACHIEVEMENTS) {
		if (ACHIEVEMENTS.hasOwnProperty(id)) {
			var achievement = ACHIEVEMENTS[id]
			result.push({
				id: achievement.id,
				name: achievement.name,
				description: achievement.description,
				icon: achievement.icon,
				color: achievement.color,
				unlocked: !!unlocked_achievements[id],
				unlocked_at: unlocked_achievements[id] ? unlocked_achievements[id].unlocked_at : null
			})
		}
	}
	return result
}

// Get unlocked count
var get_unlocked_count = function () {
	var count = 0
	for (var id in unlocked_achievements) {
		if (unlocked_achievements.hasOwnProperty(id)) {
			count++
		}
	}
	return count
}

// Get total count
var get_total_count = function () {
	var count = 0
	for (var id in ACHIEVEMENTS) {
		if (ACHIEVEMENTS.hasOwnProperty(id)) {
			count++
		}
	}
	return count
}

// Get and clear pending notifications
var get_pending_notifications = function () {
	var notifications = pending_notifications.slice()
	pending_notifications = []
	return notifications
}

// Reset achievements
var reset_achievements = function () {
	unlocked_achievements = {}
	pending_notifications = []
	save_achievements()
}

// Initialize
load_achievements()

module.exports = {
	check_achievements: check_achievements,
	get_all_achievements: get_all_achievements,
	get_unlocked_count: get_unlocked_count,
	get_total_count: get_total_count,
	get_pending_notifications: get_pending_notifications,
	reset_achievements: reset_achievements,
	ACHIEVEMENTS: ACHIEVEMENTS
}
