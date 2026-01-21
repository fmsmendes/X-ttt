import React, {Component} from 'react'

import { get_cell_name } from '../../helpers/game_analysis'

export default class GameAnalysisPanel extends Component {

	constructor (props) {
		super(props)
	}

//	------------------------	------------------------	------------------------

	render () {
		const { analysis_data, onClose } = this.props

		if (!analysis_data) return null

		return (
			<div id='GameAnalysisPanel'>
				<div className='analysis_header'>
					<h3>Game Analysis</h3>
					<button type='button' onClick={onClose} className='close_btn'>
						<i className='fa fa-times'></i>
					</button>
				</div>

				<div className='analysis_content'>
					{analysis_data.optimal_play ? (
						<div className='perfect_play'>
							<span className='icon'>&#127942;</span>
							<p>Perfect play! No missed winning moves.</p>
						</div>
					) : (
						<div className='missed_moves'>
							<p className='summary'>
								You missed <strong>{analysis_data.missed_wins.length}</strong> winning
								{analysis_data.missed_wins.length === 1 ? ' opportunity' : ' opportunities'}:
							</p>
							<ul className='missed_list'>
								{analysis_data.missed_wins.map((miss, idx) => (
									<li key={idx} className='missed_item'>
										<span className='turn_badge'>Turn {miss.turn}</span>
										<span className='miss_detail'>
											You played {get_cell_name(miss.cell_played)}, but could have won at{' '}
											<strong>{miss.winning_cells.map(get_cell_name).join(' or ')}</strong>
										</span>
									</li>
								))}
							</ul>
						</div>
					)}
				</div>

				<div className='analysis_tip'>
					<span className='tip_icon'>&#128161;</span>
					<span className='tip_text'>
						{analysis_data.optimal_play
							? 'Great game! Keep up the good work.'
							: 'Tip: Always check for two-in-a-row before making your move!'
						}
					</span>
				</div>
			</div>
		)
	}

}
