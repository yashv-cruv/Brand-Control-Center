import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const selectWithSearchStyles = createUseStyles({
	container: {
		position: 'relative',
		'& .disabled': {
			pointerEvents: 'none',
			opacity: '0.7',
		},
	},
	inputContainer: {
		'& input': {
			fontWeight: 600,
			cursor: 'default !important',
		},

		'& svg': {
			position: 'absolute',
			right: '9px',
			top: '8px',
			fontSize: '21px',
			// zIndex: 9,
		},
	},

	menuContainer: {
		zIndex: 1,
		marginTop: '8px',
		position: 'absolute',
		width: '100%',
		background: 'var(--bs-white)',
		padding: '12px',
		borderRadius: '12px',
		border: '1px rgba(222, 226, 230, 0.5)',
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.1)',
	},

	menuSearchBar: {
		position: 'relative',
		'& svg': {
			left: 1,
			background: COLORS.gray100,
			height: 30,
			width: 32,
			top: 1,
			padding: 6,
			borderRadius: '12px 0px 0px 12px',
			boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
			color: '#999999',
		},
		'& input': {
			height: '32px',
			paddingLeft: '42px',

			'&::placeholder': {
				fontWeight: 400,
				opacity: 1 /* Firefox */,
			},

			'&::-ms-input-placeholder': {
				fontWeight: 400,
			},
		},
	},

	menuList: {
		marginTop: '12px',
		marginBottom: 0,
		listStyle: 'none',
		paddingLeft: 0,
		maxHeight: 192,
		overflowY: 'auto',

		'&::-webkit-scrollbar': {
			width: '4px !important',
			height: '5px !important',
		},

		'& li': {
			display: 'flex',
			alignItems: 'center',
			fontSize: '12px',
			fontWeight: 400,
			color: 'var(--bs-gray-900)',
			borderRadius: '8px',
			padding: '8px 12px',
			cursor: 'pointer',
			lineHeight: '140%',
			marginBottom: '4px',

			'&:last-child': {
				marginBottom: 0,
			},

			'&.is-active': {
				color: 'var(--bs-white)',
				backgroundColor: 'var(--bs-primary) !important',
			},

			'&:hover': {
				background: COLORS.blue200,
			},
		},
	},
});
