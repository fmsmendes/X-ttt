jest.unmock('../game_stats')

import { record_game, get_stats, get_history, reset_stats, get_streak } from '../game_stats'

describe('game_stats', () => {

	beforeEach(() => {
		reset_stats()
	})

	describe('record_game and get_stats', () => {

		it('starts with zero stats', () => {
			const stats = get_stats()
			expect(stats.wins).toBe(0)
			expect(stats.losses).toBe(0)
			expect(stats.draws).toBe(0)
			expect(stats.games_played).toBe(0)
			expect(stats.win_rate).toBe(0)
		})

		it('records a win correctly', () => {
			record_game('win', 'comp', 'hard', 5)
			const stats = get_stats()
			expect(stats.wins).toBe(1)
			expect(stats.games_played).toBe(1)
			expect(stats.win_rate).toBe(100)
		})

		it('records a loss correctly', () => {
			record_game('loss', 'comp', 'hard', 6)
			const stats = get_stats()
			expect(stats.losses).toBe(1)
			expect(stats.games_played).toBe(1)
			expect(stats.win_rate).toBe(0)
		})

		it('records a draw correctly', () => {
			record_game('draw', 'comp', 'medium', 9)
			const stats = get_stats()
			expect(stats.draws).toBe(1)
			expect(stats.games_played).toBe(1)
		})

		it('calculates win rate correctly', () => {
			record_game('win', 'comp', 'easy', 5)
			record_game('win', 'comp', 'easy', 5)
			record_game('loss', 'comp', 'easy', 6)
			record_game('draw', 'comp', 'easy', 9)
			const stats = get_stats()
			expect(stats.win_rate).toBe(50) // 2 wins out of 4 games
		})

	})

	describe('get_history', () => {

		it('returns empty array initially', () => {
			const history = get_history()
			expect(history.length).toBe(0)
		})

		it('records game in history', () => {
			record_game('win', 'comp', 'hard', 5)
			const history = get_history()
			expect(history.length).toBe(1)
			expect(history[0].result).toBe('win')
			expect(history[0].game_type).toBe('comp')
			expect(history[0].difficulty).toBe('hard')
			expect(history[0].moves_count).toBe(5)
		})

		it('returns newest first', () => {
			record_game('win', 'comp', 'easy', 5)
			record_game('loss', 'comp', 'hard', 6)
			const history = get_history()
			expect(history[0].result).toBe('loss')
			expect(history[1].result).toBe('win')
		})

	})

	describe('get_streak', () => {

		it('returns null streak when no games', () => {
			const streak = get_streak()
			expect(streak.type).toBe(null)
			expect(streak.count).toBe(0)
		})

		it('counts win streak', () => {
			record_game('win', 'comp', 'easy', 5)
			record_game('win', 'comp', 'easy', 5)
			record_game('win', 'comp', 'easy', 5)
			const streak = get_streak()
			expect(streak.type).toBe('win')
			expect(streak.count).toBe(3)
		})

		it('resets streak on different result', () => {
			record_game('win', 'comp', 'easy', 5)
			record_game('win', 'comp', 'easy', 5)
			record_game('loss', 'comp', 'easy', 6)
			const streak = get_streak()
			expect(streak.type).toBe('loss')
			expect(streak.count).toBe(1)
		})

	})

	describe('reset_stats', () => {

		it('resets all stats to zero', () => {
			record_game('win', 'comp', 'easy', 5)
			record_game('loss', 'comp', 'easy', 6)
			reset_stats()
			const stats = get_stats()
			expect(stats.wins).toBe(0)
			expect(stats.losses).toBe(0)
			expect(stats.games_played).toBe(0)
		})

		it('clears history', () => {
			record_game('win', 'comp', 'easy', 5)
			reset_stats()
			const history = get_history()
			expect(history.length).toBe(0)
		})

	})

})
