import React, {Component} from 'react'

import TweenMax from 'gsap'

export default class AchievementNotification extends Component {

	constructor (props) {
		super(props)
	}

//	------------------------	------------------------	------------------------

	componentDidMount () {
		// Animate in
		TweenMax.from(this.refs.notification, 0.5, {
			y: -100,
			opacity: 0,
			ease: Power3.easeOut
		})

		// Auto dismiss after delay
		var self = this
		setTimeout(function () {
			self.handleClose()
		}, 4000)
	}

//	------------------------	------------------------	------------------------

	render () {
		var achievement = this.props.achievement

		return (
			<div
				ref='notification'
				className='achievement_notification'
				onClick={this.handleClose.bind(this)}
			>
				<div className='notification_content'>
					<div className='notification_badge'>
						<i className='fa fa-trophy'></i>
					</div>
					<div className='notification_text'>
						<span className='notification_title'>Achievement Unlocked!</span>
						<span className='notification_name'>{achievement.name}</span>
					</div>
					<div
						className='notification_icon'
						style={{background: achievement.color}}
					>
						<i className={'fa ' + achievement.icon}></i>
					</div>
				</div>
			</div>
		)
	}

//	------------------------	------------------------	------------------------

	handleClose () {
		var self = this
		TweenMax.to(this.refs.notification, 0.3, {
			y: -100,
			opacity: 0,
			ease: Power3.easeIn,
			onComplete: function () {
				self.props.onClose && self.props.onClose()
			}
		})
	}

}
