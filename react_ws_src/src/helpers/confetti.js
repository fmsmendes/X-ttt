// Simple confetti animation for win celebrations
// Creates colorful particles that fall from the top

var confetti = {
	colors: ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#43e97b', '#fa709a', '#fee140'],

	create: function (count) {
		count = count || 100
		var container = document.createElement('div')
		container.id = 'confetti-container'
		container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden;'
		document.body.appendChild(container)

		for (var i = 0; i < count; i++) {
			this.createParticle(container, i)
		}

		// Remove container after animation
		setTimeout(function() {
			if (container && container.parentNode) {
				container.parentNode.removeChild(container)
			}
		}, 4000)
	},

	createParticle: function (container, index) {
		var particle = document.createElement('div')
		var color = this.colors[Math.floor(Math.random() * this.colors.length)]
		var size = Math.random() * 10 + 5
		var left = Math.random() * 100
		var delay = Math.random() * 0.5
		var duration = Math.random() * 2 + 2
		var rotation = Math.random() * 360
		var rotationSpeed = (Math.random() - 0.5) * 720

		// Random shape: square, circle, or rectangle
		var shapes = ['50%', '0%', '30%']
		var borderRadius = shapes[Math.floor(Math.random() * shapes.length)]

		particle.style.cssText = [
			'position: absolute',
			'width: ' + size + 'px',
			'height: ' + (size * (Math.random() * 0.5 + 0.5)) + 'px',
			'background: ' + color,
			'left: ' + left + '%',
			'top: -20px',
			'border-radius: ' + borderRadius,
			'opacity: 1',
			'transform: rotate(' + rotation + 'deg)',
			'animation: confetti-fall ' + duration + 's ease-out ' + delay + 's forwards'
		].join(';')

		container.appendChild(particle)
	}
}

// Add keyframe animation if not already added
var addConfettiStyles = function () {
	if (document.getElementById('confetti-styles')) return

	var style = document.createElement('style')
	style.id = 'confetti-styles'
	style.textContent = [
		'@keyframes confetti-fall {',
		'  0% { transform: translateY(0) rotate(0deg); opacity: 1; }',
		'  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }',
		'}'
	].join('\n')
	document.head.appendChild(style)
}

// Initialize styles
addConfettiStyles()

module.exports = confetti
