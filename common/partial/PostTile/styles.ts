'use client';

import { createUseStyles } from 'react-jss';
import { COLORS } from '@styles/colors';

export const usePostTileStyles = createUseStyles({
	tileContainer: {
		position: 'relative',
		border: `1px solid ${COLORS.gray300}`,
		overflow: 'hidden',
		transition: 'border 0.3s ease',

		'& .form-check': {
			margin: 0,
			padding: 0,
			minHeight: 0,
		},

		// Animation CSS

		'&:hover': {
			border: `1px solid ${COLORS.primary}`,
			transform: 'scale(1.01)', // Enable zoom effect on hover
		},

		'&:hover $overlay': {
			opacity: 1,
		},

		'&:hover $animatedDiv': {
			transform: 'translateY(0%)',
			opacity: 1,
		},

		'&:hover $cardBottomInfo': {
			transform: 'translateY(100%)',
			opacity: 0,
		},

		'&:hover $fadeInOnHover': {
			opacity: 1,
		},
	},

	overlay: {
		position: 'absolute',
		inset: 0,
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		background: 'rgba(0,0,0,0.4)',
		opacity: 0,
		transition: 'opacity 0.3s ease',
	},

	animatedDiv: {
		bottom: 0,
		left: 0,
		transform: 'translateY(100%)',
		opacity: 0,
		transition: 'transform 0.4s ease, opacity 0.3s ease',
	},

	cardBottomInfo: {
		left: 0,
		transition: 'transform 0.4s ease, opacity 0.3s ease',
	},

	fadeInOnHover: {
		inset: 0,
		opacity: 0,
		transition: 'opacity 0.3s ease',
	},

	remainingOverlay: {
		position: 'absolute',
		inset: 0,
		borderRadius: 8,
		backgroundColor: 'rgba(0,0,0,0.4)',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},

	remainingBadge: {
		backgroundColor: 'rgba(0,0,0,0.4)',
		borderRadius: 24,
		padding: '6px 8px',
		fontSize: 20,
		lineHeight: 'normal',
		whiteSpace: 'nowrap',
		color: COLORS.white,
		fontWeight: 600,
	},
});
