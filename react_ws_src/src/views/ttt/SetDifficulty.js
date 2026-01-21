import React, {Component} from 'react'

export default class SetDifficulty extends Component {

	constructor (props) {
		super(props)

		this.state = {}
	}

//	------------------------	------------------------	------------------------

	render () {
		return (
			<div id='SetDifficulty'>

				<h1>Choose Difficulty</h1>

				<div className='difficulty-buttons'>
					<button type='submit' onClick={this.selEasy.bind(this)} className='button long easy'>
						<span>🟢 Easy - Random moves</span>
					</button>

					<button type='submit' onClick={this.selMedium.bind(this)} className='button long medium'>
						<span>🟡 Medium - Sometimes smart</span>
					</button>

					<button type='submit' onClick={this.selHard.bind(this)} className='button long hard'>
						<span>🔴 Hard - Unbeatable AI</span>
					</button>

					<button type='button' onClick={this.goBack.bind(this)} className='button long secondary'>
						<span>← Back</span>
					</button>
				</div>

			</div>
		)
	}

//	------------------------	------------------------	------------------------

	selEasy (e) {
		this.props.onSetDifficulty('easy')
	}

//	------------------------	------------------------	------------------------

	selMedium (e) {
		this.props.onSetDifficulty('medium')
	}

//	------------------------	------------------------	------------------------

	selHard (e) {
		this.props.onSetDifficulty('hard')
	}

//	------------------------	------------------------	------------------------

	goBack (e) {
		this.props.onBack()
	}

}
