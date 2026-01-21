jest.unmock('../ttt_ai')

import ttt_ai_move, { get_empty_cells, check_winner, is_board_full } from '../ttt_ai'

describe('ttt_ai', () => {

	describe('get_empty_cells', () => {

		it('returns all cells when board is empty', () => {
			const cell_vals = {}
			const empty = get_empty_cells(cell_vals)
			expect(empty.length).toBe(9)
		})

		it('returns correct empty cells', () => {
			const cell_vals = { c1: 'x', c5: 'o' }
			const empty = get_empty_cells(cell_vals)
			expect(empty.length).toBe(7)
			expect(empty).not.toContain('c1')
			expect(empty).not.toContain('c5')
		})

	})

	describe('check_winner', () => {

		it('returns null when no winner', () => {
			const cell_vals = { c1: 'x', c2: 'o' }
			expect(check_winner(cell_vals)).toBe(null)
		})

		it('detects horizontal win', () => {
			const cell_vals = { c1: 'x', c2: 'x', c3: 'x' }
			expect(check_winner(cell_vals)).toBe('x')
		})

		it('detects vertical win', () => {
			const cell_vals = { c1: 'o', c4: 'o', c7: 'o' }
			expect(check_winner(cell_vals)).toBe('o')
		})

		it('detects diagonal win', () => {
			const cell_vals = { c1: 'x', c5: 'x', c9: 'x' }
			expect(check_winner(cell_vals)).toBe('x')
		})

	})

	describe('is_board_full', () => {

		it('returns false for empty board', () => {
			expect(is_board_full({})).toBe(false)
		})

		it('returns true for full board', () => {
			const cell_vals = {
				c1: 'x', c2: 'o', c3: 'x',
				c4: 'o', c5: 'x', c6: 'o',
				c7: 'o', c8: 'x', c9: 'o'
			}
			expect(is_board_full(cell_vals)).toBe(true)
		})

	})

	describe('ttt_ai_move', () => {

		it('returns a valid cell', () => {
			const cell_vals = { c1: 'x' }
			const move = ttt_ai_move(cell_vals, 'hard')
			expect(move).toMatch(/^c[2-9]$/)
		})

		it('blocks winning move on hard', () => {
			// Player about to win with c3
			const cell_vals = { c1: 'x', c2: 'x' }
			const move = ttt_ai_move(cell_vals, 'hard')
			expect(move).toBe('c3')
		})

		it('takes winning move on hard', () => {
			// AI can win with c3
			const cell_vals = { c1: 'o', c2: 'o', c4: 'x', c5: 'x' }
			const move = ttt_ai_move(cell_vals, 'hard')
			expect(move).toBe('c3')
		})

		it('takes center on empty board (hard)', () => {
			const cell_vals = {}
			const move = ttt_ai_move(cell_vals, 'hard')
			// Center or corner are optimal first moves
			expect(['c1', 'c3', 'c5', 'c7', 'c9']).toContain(move)
		})

		it('returns valid move on easy', () => {
			const cell_vals = { c5: 'x' }
			const move = ttt_ai_move(cell_vals, 'easy')
			expect(move).not.toBe('c5')
			expect(move).toMatch(/^c[1-9]$/)
		})

	})

})
