import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const useCommunityListStyles = createUseStyles({
	textBody: {
		fontSize: '14px',
	},
	textSubtitle: {
		fontSize: '12px',
	},
	textTitle: {
		fontSize: '16px',
		fontWeight: 500,
	},
	dropdownToggleIconUp: {
		rotate: '90deg',
	},
	dropdownToggleIconDown: {
		rotate: '270deg',
	},
	socialLinksIcon: {
		height: 24,
		width: 24,
		color: COLORS.gray600,
	},
	selectAllCheckbox: {
		'&.form-check-input': {
			'--bs-form-check-bg': '#fff',
		},
	},
});

export const useVideosStyle = createUseStyles({
	imageClass: {
		cursor: 'pointer',
		border: '1px solid transparent',
		'&:hover': {
			border: `1px solid ${COLORS.primary}`,
		},
		'&:hover $overlay': {
			display: 'flex',
		},
	},
	imageDisabled: {
		cursor: 'default',
		pointerEvents: 'none',
	},
	overlay: {
		position: 'absolute',
		display: 'none',
		top: 0,
		left: 0,
		width: '100%',
		height: '100%',
	},
});

export const useClipsStyles = createUseStyles({
	publicClip: {
		display: 'flex',
		alignItems: 'center',
		gap: '4px',
		padding: '4px 8px',
		borderRadius: '50px',
		backgroundColor: '#F0EFFB',
		color: '#5C4FB3',
		lineHeight: 'normal',
	},
	AcmClip: {
		display: 'flex',
		alignItems: 'center',
		gap: '4px',
		padding: '4px 8px',
		borderRadius: '50px',
		backgroundColor: '#DAF2EE',
		lineHeight: 'normal',
		whiteSpace: 'nowrap',

		'& .icon > svg': {
			width: '16px',
			height: '16px',
		},
	},
	suggested: {
		padding: '2px 8px',
		borderRadius: '8px',
		border: '1px solid #F7D6E6',
		backgroundColor: '#FBEBF3',
		color: '#D63384',
		lineHeight: 'normal',
	},
	count: {
		padding: '2px 8px',
		borderRadius: '12px',
		backgroundColor: COLORS.primary,
		lineHeight: 'normal',
	},
});
