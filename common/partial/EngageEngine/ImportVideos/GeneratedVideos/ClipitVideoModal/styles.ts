import { createUseStyles } from 'react-jss';

export const clipitVideoPlayerStyles = createUseStyles({
	bottomContainer: {
		position: 'absolute',
		bottom: 0,
		width: '100%',
		height: '66px',
		background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.00) 0%, rgba(0, 0, 0, 0.80) 100%)',
	},
	controls: {
		position: 'absolute',
		bottom: '8px',
		width: '100%',
	},
	duration: {
		position: 'absolute',
		marginLeft: '12px',
		height: '4px',
		bottom: '38px',
		boxSizing: 'border-box',
	},
	range: {
		'& input[type="range"]': {
			WebkitAppearance: 'none',
			width: '100%',
			background: 'transparent',
		},
		'& input[type="range"]:focus': {
			outline: 'none',
		},
		'& input[type="range"]::-webkit-slider-thumb': {
			WebkitAppearance: 'none',
			borderRadius: '1px',
			height: '12px',
			width: '6px',
			background: '#0645FF',
			cursor: 'pointer',
			marginTop: '-4px',
			boxShadow: '0px 4px 6px 3px rgba(0, 0, 0, 0.10)',
		},
		'& input[type="range"]::-moz-range-thumb': {
			borderRadius: '1px',
			height: '12px',
			width: '6px',
			background: '#0645FF',
			cursor: 'pointer',
			boxShadow: '0px 4px 6px 3px rgba(0, 0, 0, 0.10)',
		},
		'& input[type="range"]::-ms-thumb': {
			borderRadius: '1px',
			height: '12px',
			width: '6px',
			background: '#0645FF',
			cursor: 'pointer',
			boxShadow: '0px 4px 6px 3px rgba(0, 0, 0, 0.10)',
		},
		'& input[type="range"]::-webkit-slider-runnable-track': {
			width: '100%',
			height: '4px',
			cursor: 'pointer',
			background: 'transparent',
			transition: 'background 0.3s ease',
		},
		'& input[type="range"]::-moz-range-track': {
			width: '100%',
			height: '4px',
			cursor: 'pointer',
			background: 'transparent',
			transition: 'background 0.3s ease',
		},
		'& input[type="range"]::-ms-track': {
			width: '100%',
			cursor: 'pointer',
			background: 'transparent',
			borderColor: 'transparent',
			color: 'transparent',
			transition: 'background 0.3s ease',
		},
		'& input[type="range"]::-ms-fill-lower': {
			background: '#2a6495',
			border: '0.2px solid #010101',
			borderRadius: '2.6px',
			boxShadow: '1px 1px 1px #000000, 0px 0px 1px #0d0d0d',
		},
		'& input[type="range"]:focus::-ms-fill-lower': {
			background: '#3071a9',
		},
		'& input[type="range"]::-ms-fill-upper': {
			background: '#3071a9',
			border: '0.2px solid #010101',
			borderRadius: '2.6px',
			boxShadow: '1px 1px 1px #000000, 0px 0px 1px #0d0d0d',
		},
		'& input[type="range"]:focus::-ms-fill-upper': {
			background: '#367ebd',
		},
	},
});
