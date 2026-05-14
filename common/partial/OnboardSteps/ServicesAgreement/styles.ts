import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const shareSplitCardStyles = createUseStyles(() => ({
	primary: {
		backgroundColor: COLORS.blue200,
		border: '1px solid #DBE1FE !important',
		color: '#4D69FA',
		borderRadius: 12,
		minHeight: '80px',

		'&.btn:active': {
			borderColor: 'transparent',
		},

		'& svg': {
			color: '#4D69FA',
		},

		'& input': {
			borderRadius: '12px',
			border: '2px solid #DBE1FE',
			padding: '0px 12px',
			fontSize: '28px',
			fontWeight: '600 !important',
			maxWidth: '64px',
			color: '#4D69FA',
			userSelect: 'none !important',

			'&:focus': {
				color: '#4D69FA',
				border: '2px solid #DBE1FE',
				boxShadow: 'none',
			},

			'&:disabled': {
				border: 'none',
				backgroundColor: 'transparent',
				boxShadow: 'none',
				width: 'fit-content',
				padding: 0,
				margin: 0,
				textAlign: 'end',
			},
		},

		'&.disabled': {
			opacity: 0.4,
			userSelect: 'none',
			pointerEvents: 'none',
		},
	},
	secondary: {
		backgroundColor: '#FBEBF3',
		border: '1px solid #F7D6E6 !important',
		color: '#D63384',
		minHeight: '80px',
		borderRadius: 12,

		'&.btn:active': {
			borderColor: 'transparent',
		},

		'& svg': {
			color: '#D63384',
		},

		'& input': {
			borderRadius: '12px',
			border: '2px solid #F7D6E6',
			padding: '0px 12px',
			fontSize: '28px',
			fontWeight: '600 !important',
			maxWidth: '64px',
			color: '#D63384',

			'&:focus': {
				color: '#D63384',
				border: '2px solid #F7D6E6',
				boxShadow: 'none',
			},

			'&:disabled': {
				border: 'none',
				backgroundColor: 'transparent',
				boxShadow: 'none',
				width: 'fit-content',
				padding: 0,
				margin: 0,
				textAlign: 'end',
			},
		},

		'&.disabled': {
			opacity: 0.4,
			userSelect: 'none',
			pointerEvents: 'none',
		},
	},
}));
