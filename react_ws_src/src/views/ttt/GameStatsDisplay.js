import React, {Component} from 'react'

import { get_stats, get_streak, get_history, get_difficulty_stats, reset_stats } from '../../helpers/game_stats'

export default class GameStatsDisplay extends Component {

	constructor (props) {
		super(props)

		this.state = {
			show_history: false
		}
	}

//	------------------------	------------------------	------------------------

	render () {
		const stats = get_stats()
		const streak = get_streak()
		const history = get_history()
		const difficulty_stats = get_difficulty_stats()

		// Check if any difficulty has games played
		const has_difficulty_games =
			difficulty_stats.easy.games > 0 ||
			difficulty_stats.medium.games > 0 ||
			difficulty_stats.hard.games > 0

		return (
			<div id='GameStatsDisplay'>

				<h3>Your Stats</h3>

				<div className='stats_grid'>
					<div className='stat_item wins'>
						<span className='stat_value'>{stats.wins}</span>
						<span className='stat_label'>Wins</span>
					</div>
					<div className='stat_item losses'>
						<span className='stat_value'>{stats.losses}</span>
						<span className='stat_label'>Losses</span>
					</div>
					<div className='stat_item draws'>
						<span className='stat_value'>{stats.draws}</span>
						<span className='stat_label'>Draws</span>
					</div>
					<div className='stat_item winrate'>
						<span className='stat_value'>{stats.win_rate}%</span>
						<span className='stat_label'>Win Rate</span>
					</div>
				</div>

				{streak.count > 1 &&
					<div className='streak_info'>
						{streak.type === 'win' && <span className='streak win'>{streak.count} Win Streak!</span>}
						{streak.type === 'loss' && <span className='streak loss'>{streak.count} Loss Streak</span>}
						{streak.type === 'draw' && <span className='streak draw'>{streak.count} Draws in a row</span>}
					</div>
				}

				{has_difficulty_games &&
					<div className='difficulty_breakdown'>
						<h4>Win Rate by Difficulty</h4>
						<div className='difficulty_grid'>
							{difficulty_stats.easy.games > 0 &&
								<div className='difficulty_item easy'>
									<span className='difficulty_label'>Easy</span>
									<span className='difficulty_winrate'>{difficulty_stats.easy.win_rate}%</span>
									<span className='difficulty_games'>
										{difficulty_stats.easy.wins}W / {difficulty_stats.easy.losses}L / {difficulty_stats.easy.draws}D
									</span>
								</div>
							}
							{difficulty_stats.medium.games > 0 &&
								<div className='difficulty_item medium'>
									<span className='difficulty_label'>Medium</span>
									<span className='difficulty_winrate'>{difficulty_stats.medium.win_rate}%</span>
									<span className='difficulty_games'>
										{difficulty_stats.medium.wins}W / {difficulty_stats.medium.losses}L / {difficulty_stats.medium.draws}D
									</span>
								</div>
							}
							{difficulty_stats.hard.games > 0 &&
								<div className='difficulty_item hard'>
									<span className='difficulty_label'>Hard</span>
									<span className='difficulty_winrate'>{difficulty_stats.hard.win_rate}%</span>
									<span className='difficulty_games'>
										{difficulty_stats.hard.wins}W / {difficulty_stats.hard.losses}L / {difficulty_stats.hard.draws}D
									</span>
								</div>
							}
						</div>
					</div>
				}

				<div className='stats_actions'>
					{history.length > 0 &&
						<button type='button' onClick={this.toggleHistory.bind(this)} className='button small'>
							<span>{this.state.show_history ? 'Hide History' : 'Show History'}</span>
						</button>
					}

					{stats.games_played > 0 &&
						<button type='button' onClick={this.handleReset.bind(this)} className='button small secondary'>
							<span>Reset Stats</span>
						</button>
					}
				</div>

				{this.state.show_history && history.length > 0 &&
					<div className='game_history'>
						<h4>Recent Games</h4>
						<ul>
							{history.slice(0, 20).map((game, idx) => (
								<li key={idx} className={'history_item ' + game.result}>
									<span className='result'>{this.formatResult(game.result)}</span>
									<span className='game_info'>
										{game.game_type === 'live'
										? <span><i className='fa fa-user'></i> vs Player</span>
										: <span><i className='fa fa-laptop'></i> vs AI</span>
									}
										{game.difficulty && <span className='difficulty'>{game.difficulty}</span>}
									</span>
									<span className='moves'>{game.moves_count} moves</span>
								</li>
							))}
						</ul>
					</div>
				}

				{stats.games_played === 0 &&
					<div style={{textAlign: 'center', color: '#95a5a6', padding: '20px 0'}}>
						<p>No games played yet.</p>
						<p style={{fontSize: '12px'}}>Start a game to track your stats!</p>
					</div>
				}

			</div>
		)
	}

//	------------------------	------------------------	------------------------

	formatResult (result) {
		switch (result) {
			case 'win':
				return 'Win'
			case 'loss':
				return 'Loss'
			case 'draw':
				return 'Draw'
			default:
				return result
		}
	}

//	------------------------	------------------------	------------------------

	toggleHistory () {
		this.setState({
			show_history: !this.state.show_history
		})
	}

//	------------------------	------------------------	------------------------

	handleReset () {
		if (confirm('Reset all stats? This cannot be undone.')) {
			reset_stats()
			this.forceUpdate()
		}
	}

}
