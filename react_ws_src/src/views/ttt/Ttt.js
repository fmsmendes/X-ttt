import React, { Component} from 'react'
import { Link } from 'react-router'

import SetName from './SetName'
import SetGameType from './SetGameType'
import SetDifficulty from './SetDifficulty'
import GameStatsDisplay from './GameStatsDisplay'
import AchievementsPanel from './AchievementsPanel'

import GameMain from './GameMain'

export default class Ttt extends Component {

	constructor (props) {
		super(props)

		this.state = {
			game_step: this.set_game_step(),
			stats_key: 0
		}
	}

//	------------------------	------------------------	------------------------

	render () {

		const {game_step} = this.state

		console.log(game_step)

		return (
			<section id='TTT_game'>
				{game_step == 'set_name' &&
					<div id='page-container'>
						<SetName onSetName={this.saveUserName.bind(this)} />
					</div>
				}

				{game_step != 'set_name' &&
					<div id='page-container'>
						<div className='welcome_header'>
							<h2>Welcome, {app.settings.curr_user.name}</h2>
						</div>

						<div className='game_layout'>
							<div className='game_column'>
								{game_step == 'set_game_type' && <SetGameType
																	onSetType={this.saveGameType.bind(this)}
																/>}

								{game_step == 'set_difficulty' && <SetDifficulty
																	onSetDifficulty={this.saveDifficulty.bind(this)}
																	onBack={this.goBackToGameType.bind(this)}
																/>}

								{game_step == 'start_game' && <GameMain
																	game_type={this.state.game_type}
																	difficulty={this.state.difficulty}
																	onEndGame={this.gameEnd.bind(this)}
																	onGameFinish={this.refreshStats.bind(this)}
																/>}
							</div>

							<div className='stats_column'>
								<GameStatsDisplay key={this.state.stats_key} />
								<AchievementsPanel key={'ach_' + this.state.stats_key} />
							</div>
						</div>
					</div>
				}
			</section>
		)
	}

//	------------------------	------------------------	------------------------

	saveUserName (n) {
		app.settings.curr_user = {}
		app.settings.curr_user.name = n

		this.upd_game_step()
	}

//	------------------------	------------------------	------------------------

	saveGameType (t) {
		this.state.game_type = t

		this.upd_game_step()
	}

//	------------------------	------------------------	------------------------

	saveDifficulty (d) {
		this.state.difficulty = d

		this.upd_game_step()
	}

//	------------------------	------------------------	------------------------

	goBackToGameType () {
		this.state.game_type = null
		this.state.difficulty = null

		this.upd_game_step()
	}

//	------------------------	------------------------	------------------------

	gameEnd (t) {
		this.state.game_type = null
		this.state.difficulty = null
		this.state.stats_key = this.state.stats_key + 1

		this.upd_game_step()
	}

//	------------------------	------------------------	------------------------

	refreshStats () {
		this.setState({
			stats_key: this.state.stats_key + 1
		})
	}

//	------------------------	------------------------	------------------------
//	------------------------	------------------------	------------------------

	upd_game_step () {

		this.setState({
			game_step: this.set_game_step()
		})
	}

//	------------------------	------------------------	------------------------

	set_game_step () {

		if (!app.settings.curr_user || !app.settings.curr_user.name)
			return 'set_name'
		else if (!this.state.game_type)
			return 'set_game_type'
		else if (this.state.game_type == 'comp' && !this.state.difficulty)
			return 'set_difficulty'
		else
			return 'start_game'
	}

}

//	------------------------	------------------------	------------------------

Ttt.propTypes = {
	params: React.PropTypes.any
}

Ttt.contextTypes = {
  router: React.PropTypes.object.isRequired
}