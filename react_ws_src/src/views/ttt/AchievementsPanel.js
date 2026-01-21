import React, {Component} from 'react'

import { get_all_achievements, get_unlocked_count, get_total_count } from '../../helpers/achievements'

export default class AchievementsPanel extends Component {

	constructor (props) {
		super(props)

		this.state = {
			show_all: false
		}
	}

//	------------------------	------------------------	------------------------

	render () {
		var achievements = get_all_achievements()
		var unlocked_count = get_unlocked_count()
		var total_count = get_total_count()

		// Sort: unlocked first, then locked
		achievements.sort(function (a, b) {
			if (a.unlocked && !b.unlocked) return -1
			if (!a.unlocked && b.unlocked) return 1
			return 0
		})

		// Show 9 achievements by default (3 rows), or all if showing all
		var displayed = this.state.show_all ? achievements : achievements.slice(0, 9)

		return (
			<div id='AchievementsPanel'>
				<div className='achievements_header'>
					<h3>Achievements</h3>
					<span className='achievement_count'>{unlocked_count} / {total_count}</span>
				</div>

				<div className='achievements_progress'>
					<div className='progress_bar'>
						<div
							className='progress_fill'
							style={{width: (unlocked_count / total_count * 100) + '%'}}
						></div>
					</div>
				</div>

				<div className='achievements_grid'>
					{displayed.map(function (achievement) {
						return (
							<div
								key={achievement.id}
								className={'achievement_item ' + (achievement.unlocked ? 'unlocked' : 'locked')}
								title={achievement.description}
							>
								<div
									className='achievement_icon'
									style={achievement.unlocked ? {background: achievement.color} : {}}
								>
									<i className={'fa ' + achievement.icon}></i>
								</div>
								<div className='achievement_info'>
									<span className='achievement_name'>{achievement.name}</span>
									<span className='achievement_desc'>{achievement.description}</span>
								</div>
								{achievement.unlocked && <i className='fa fa-check unlocked_check'></i>}
							</div>
						)
					})}
				</div>

				{!this.state.show_all && achievements.length > displayed.length &&
					<button
						type='button'
						className='button small'
						onClick={this.toggleShowAll.bind(this)}
					>
						<span>Show All ({total_count})</span>
					</button>
				}

				{this.state.show_all &&
					<button
						type='button'
						className='button small secondary'
						onClick={this.toggleShowAll.bind(this)}
					>
						<span>Show Less</span>
					</button>
				}
			</div>
		)
	}

//	------------------------	------------------------	------------------------

	toggleShowAll () {
		this.setState({
			show_all: !this.state.show_all
		})
	}

}
