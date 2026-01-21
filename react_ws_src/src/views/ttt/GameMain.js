import React, {Component} from 'react'

import io from 'socket.io-client'

import TweenMax from 'gsap'

import rand_arr_elem from '../../helpers/rand_arr_elem'
import rand_to_fro from '../../helpers/rand_to_fro'
import ttt_ai_move from '../../helpers/ttt_ai'
import { record_game, get_stats, get_streak } from '../../helpers/game_stats'
import { analyze_game } from '../../helpers/game_analysis'
import { check_achievements } from '../../helpers/achievements'
import confetti from '../../helpers/confetti'
import GameAnalysisPanel from './GameAnalysisPanel'
import AchievementNotification from './AchievementNotification'

export default class SetName extends Component {

	constructor (props) {
		super(props)

		this.win_sets = [
			['c1', 'c2', 'c3'],
			['c4', 'c5', 'c6'],
			['c7', 'c8', 'c9'],

			['c1', 'c4', 'c7'],
			['c2', 'c5', 'c8'],
			['c3', 'c6', 'c9'],

			['c1', 'c5', 'c9'],
			['c3', 'c5', 'c7']
		]


		if (this.props.game_type != 'live')
			this.state = {
				cell_vals: {},
				next_turn_ply: true,
				game_play: true,
				game_stat: 'Start game - ' + this.get_difficulty_label(),
				game_result: null,
				moves_count: 0,
				move_history: [],
				show_analysis: false,
				analysis_data: null,
				achievement_notification: null
			}
		else {
			this.sock_start()

			this.state = {
				cell_vals: {},
				next_turn_ply: true,
				game_play: false,
				game_stat: 'Connecting',
				game_result: null,
				moves_count: 0,
				move_history: [],
				show_analysis: false,
				analysis_data: null,
				achievement_notification: null
			}
		}
	}

//	------------------------	------------------------	------------------------

	componentDidMount () {
    	TweenMax.from('#game_stat', 1, {display: 'none', opacity: 0, scaleX:0, scaleY:0, ease: Power4.easeIn})
    	TweenMax.from('#game_board', 1, {display: 'none', opacity: 0, x:-200, y:-200, scaleX:0, scaleY:0, ease: Power4.easeIn})
	}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	sock_start () {

		this.socket = io(app.settings.ws_conf.loc.SOCKET__io.u);

		this.socket.on('connect', function(data) {
			// console.log('socket connected', data)

			this.socket.emit('new player', { name: app.settings.curr_user.name });

		}.bind(this));

		this.socket.on('pair_players', function(data) {
			// console.log('paired with ', data)

			this.setState({
				next_turn_ply: data.mode=='m',
				game_play: true,
				game_stat: 'Playing with ' + data.opp.name
			})

		}.bind(this));


		this.socket.on('opp_turn', this.turn_opp_live.bind(this));



	}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	componentWillUnmount () {

		this.socket && this.socket.disconnect();
	}

//	------------------------	------------------------	------------------------

	clone_board (board) {
		var clone = {}
		for (var key in board) {
			if (board.hasOwnProperty(key)) {
				clone[key] = board[key]
			}
		}
		return clone
	}

//	------------------------	------------------------	------------------------

	cell_cont (c) {
		const { cell_vals } = this.state

		return (<div>
		        	{cell_vals && cell_vals[c]=='x' && <i className="fa fa-times fa-5x"></i>}
					{cell_vals && cell_vals[c]=='o' && <i className="fa fa-circle-o fa-5x"></i>}
				</div>)
	}

//	------------------------	------------------------	------------------------

	render () {
		const { cell_vals, show_analysis, analysis_data, game_result, achievement_notification } = this.state
		// console.log(cell_vals)

		// Determine game_stat CSS class
		let game_stat_class = ''
		if (game_result === 'win') game_stat_class = 'game-win'
		else if (game_result === 'loss') game_stat_class = 'game-loss'
		else if (game_result === 'draw') game_stat_class = 'game-draw'

		return (
			<div id='GameMain'>

				{achievement_notification &&
					<AchievementNotification
						achievement={achievement_notification}
						onClose={this.dismissAchievement.bind(this)}
					/>
				}

				<h1>Play {this.props.game_type}</h1>

				<div id="game_stat" className={game_stat_class}>
					<div id="game_stat_msg">{this.state.game_stat}</div>
					{this.state.game_play && <div id="game_turn_msg">{this.state.next_turn_ply ? 'Your turn' : 'Opponent turn'}</div>}
				</div>

				<div id="game_board">
					<table>
					<tbody>
						<tr>
							<td id='game_board-c1' ref='c1' onClick={this.click_cell.bind(this)}> {this.cell_cont('c1')} </td>
							<td id='game_board-c2' ref='c2' onClick={this.click_cell.bind(this)} className="vbrd"> {this.cell_cont('c2')} </td>
							<td id='game_board-c3' ref='c3' onClick={this.click_cell.bind(this)}> {this.cell_cont('c3')} </td>
						</tr>
						<tr>
							<td id='game_board-c4' ref='c4' onClick={this.click_cell.bind(this)} className="hbrd"> {this.cell_cont('c4')} </td>
							<td id='game_board-c5' ref='c5' onClick={this.click_cell.bind(this)} className="vbrd hbrd"> {this.cell_cont('c5')} </td>
							<td id='game_board-c6' ref='c6' onClick={this.click_cell.bind(this)} className="hbrd"> {this.cell_cont('c6')} </td>
						</tr>
						<tr>
							<td id='game_board-c7' ref='c7' onClick={this.click_cell.bind(this)}> {this.cell_cont('c7')} </td>
							<td id='game_board-c8' ref='c8' onClick={this.click_cell.bind(this)} className="vbrd"> {this.cell_cont('c8')} </td>
							<td id='game_board-c9' ref='c9' onClick={this.click_cell.bind(this)}> {this.cell_cont('c9')} </td>
						</tr>
					</tbody>
					</table>
				</div>

				{show_analysis && analysis_data &&
					<GameAnalysisPanel
						analysis_data={analysis_data}
						onClose={this.closeAnalysis.bind(this)}
					/>
				}

				<button type='submit' onClick={this.end_game.bind(this)} className='button'><span>End Game <span className='fa fa-caret-right'></span></span></button>

			</div>
		)
	}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	click_cell (e) {
		// console.log(e.currentTarget.id.substr(11))
		// console.log(e.currentTarget)

		if (!this.state.next_turn_ply || !this.state.game_play) return

		const cell_id = e.currentTarget.id.substr(11)
		if (this.state.cell_vals[cell_id]) return

		if (this.props.game_type != 'live')
			this.turn_ply_comp(cell_id)
		else
			this.turn_ply_live(cell_id)
	}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	turn_ply_comp (cell_id) {

		let { cell_vals, move_history } = this.state

		// Record move with board state BEFORE the move
		const board_before = this.clone_board(cell_vals)
		move_history.push({
			turn: this.state.moves_count + 1,
			player: 'x',
			cell: cell_id,
			board_before: board_before
		})

		cell_vals[cell_id] = 'x'

		TweenMax.from(this.refs[cell_id], 0.7, {opacity: 0, scaleX:0, scaleY:0, ease: Power4.easeOut})


		// this.setState({
		// 	cell_vals: cell_vals,
		// 	next_turn_ply: false
		// })

		// setTimeout(this.turn_comp.bind(this), rand_to_fro(500, 1000));

		this.state.cell_vals = cell_vals
		this.state.moves_count++
		this.state.move_history = move_history

		this.check_turn()
	}

//	------------------------	------------------------	------------------------

	turn_comp () {

		let { cell_vals, move_history } = this.state

		// Get AI move based on difficulty
		const c = ttt_ai_move(cell_vals, this.props.difficulty || 'hard')

		if (!c) return // No valid move (shouldn't happen)

		// Record AI move with board state BEFORE the move
		const board_before = this.clone_board(cell_vals)
		move_history.push({
			turn: this.state.moves_count + 1,
			player: 'o',
			cell: c,
			board_before: board_before
		})

		cell_vals[c] = 'o'

		TweenMax.from(this.refs[c], 0.7, {opacity: 0, scaleX:0, scaleY:0, ease: Power4.easeOut})


		// this.setState({
		// 	cell_vals: cell_vals,
		// 	next_turn_ply: true
		// })

		this.state.cell_vals = cell_vals
		this.state.moves_count++
		this.state.move_history = move_history

		this.check_turn()
	}

//	------------------------	------------------------	------------------------

	get_difficulty_label () {
		switch (this.props.difficulty) {
			case 'easy':
				return 'Easy'
			case 'medium':
				return 'Medium'
			case 'hard':
				return 'Hard (Unbeatable)'
			default:
				return 'Computer'
		}
	}


//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	turn_ply_live (cell_id) {

		let { cell_vals } = this.state

		cell_vals[cell_id] = 'x'

		TweenMax.from(this.refs[cell_id], 0.7, {opacity: 0, scaleX:0, scaleY:0, ease: Power4.easeOut})

		this.socket.emit('ply_turn', { cell_id: cell_id });

		// this.setState({
		// 	cell_vals: cell_vals,
		// 	next_turn_ply: false
		// })

		// setTimeout(this.turn_comp.bind(this), rand_to_fro(500, 1000));

		this.state.cell_vals = cell_vals
		this.state.moves_count++

		this.check_turn()
	}

//	------------------------	------------------------	------------------------

	turn_opp_live (data) {

		let { cell_vals } = this.state
		let empty_cells_arr = []


		const c = data.cell_id
		cell_vals[c] = 'o'

		TweenMax.from(this.refs[c], 0.7, {opacity: 0, scaleX:0, scaleY:0, ease: Power4.easeOut})


		// this.setState({
		// 	cell_vals: cell_vals,
		// 	next_turn_ply: true
		// })

		this.state.cell_vals = cell_vals
		this.state.moves_count++

		this.check_turn()
	}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	check_turn () {

		const { cell_vals, move_history } = this.state

		let win = false
		let set
		let fin = true

		if (this.props.game_type!='live')
			this.state.game_stat = 'Play - ' + this.get_difficulty_label()


		for (let i=0; !win && i<this.win_sets.length; i++) {
			set = this.win_sets[i]
			if (cell_vals[set[0]] && cell_vals[set[0]]==cell_vals[set[1]] && cell_vals[set[0]]==cell_vals[set[2]])
				win = true
		}


		for (let i=1; i<=9; i++)
			!cell_vals['c'+i] && (fin = false)

		// win && console.log('win set: ', set)

		if (win) {

			this.refs[set[0]].classList.add('win')
			this.refs[set[1]].classList.add('win')
			this.refs[set[2]].classList.add('win')

			TweenMax.killAll(true)

			// Subtle win animation
			TweenMax.staggerFrom('td.win', 0.4, {opacity: 0.5, ease: Power2.easeOut}, 0.08)

			const player_won = cell_vals[set[0]]=='x'

			// Confetti celebration on player win!
			if (player_won) {
				confetti.create(150)
			}

			// Record game stats
			record_game(
				player_won ? 'win' : 'loss',
				this.props.game_type,
				this.props.difficulty,
				this.state.moves_count
			)

			// Check achievements
			var stats = get_stats()
			var streak = get_streak()
			var newly_unlocked = check_achievements(
				stats,
				streak,
				player_won ? 'win' : 'loss',
				this.props.game_type,
				this.props.difficulty,
				this.state.moves_count
			)

			// Generate analysis for non-live games
			let analysis = null
			if (this.props.game_type !== 'live' && move_history.length > 0) {
				analysis = analyze_game(move_history, player_won)
			}

			// Show achievement notification if any unlocked
			var achievement_to_show = newly_unlocked.length > 0 ? newly_unlocked[0] : null

			this.setState({
				game_stat: (player_won ? 'You' : 'Opponent') + ' win',
				game_result: player_won ? 'win' : 'loss',
				game_play: false,
				show_analysis: analysis !== null,
				analysis_data: analysis,
				achievement_notification: achievement_to_show
			})

			// Notify parent to refresh stats
			this.props.onGameFinish && this.props.onGameFinish()

			this.socket && this.socket.disconnect();

		} else if (fin) {

			// Draw animation - shake the board
			TweenMax.to('#game_board', 0.1, {x: -5, repeat: 5, yoyo: true, ease: Power2.easeInOut})

			// Record game stats
			record_game(
				'draw',
				this.props.game_type,
				this.props.difficulty,
				this.state.moves_count
			)

			// Check achievements (for games played milestones)
			var stats = get_stats()
			var streak = get_streak()
			var newly_unlocked = check_achievements(
				stats,
				streak,
				'draw',
				this.props.game_type,
				this.props.difficulty,
				this.state.moves_count
			)

			// Generate analysis for non-live games
			let analysis = null
			if (this.props.game_type !== 'live' && move_history.length > 0) {
				analysis = analyze_game(move_history, false)
			}

			// Show achievement notification if any unlocked
			var achievement_to_show = newly_unlocked.length > 0 ? newly_unlocked[0] : null

			this.setState({
				game_stat: 'Draw',
				game_result: 'draw',
				game_play: false,
				show_analysis: analysis !== null,
				analysis_data: analysis,
				achievement_notification: achievement_to_show
			})

			// Notify parent to refresh stats
			this.props.onGameFinish && this.props.onGameFinish()

			this.socket && this.socket.disconnect();

		} else {
			this.props.game_type!='live' && this.state.next_turn_ply && setTimeout(this.turn_comp.bind(this), rand_to_fro(500, 1000));

			this.setState({
				next_turn_ply: !this.state.next_turn_ply
			})
		}

	}

//	------------------------	------------------------	------------------------

	closeAnalysis () {
		this.setState({
			show_analysis: false
		})
	}

//	------------------------	------------------------	------------------------

	dismissAchievement () {
		this.setState({
			achievement_notification: null
		})
	}

//	------------------------	------------------------	------------------------

	end_game () {
		this.socket && this.socket.disconnect();

		this.props.onEndGame()
	}



}
