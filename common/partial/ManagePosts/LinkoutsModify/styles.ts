import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const useReorderLinkItemStyle = createUseStyles({
	linkThumbnail: {
		width: '60px',
		aspectRatio: 1,
		backgroundColor: COLORS.gray100,
		borderRadius: '8px',
		overflow: 'hidden',
		flexShrink: 0,

		'& img': {
			height: '100%',
			width: '100%',
			objectFit: 'contain',
		},
	},
});

export const useLinkThumbnailStyle = createUseStyles({
	imageContainer: {
		position: 'relative',
		width: '100px',
		height: '100px',
		backgroundColor: COLORS.blue200,
		borderRadius: '8px',
	},
	imageBackground: {
		position: 'absolute',
		top: 0,
		left: 0,
		borderRadius: '12px',
		width: '100%',
		height: '100%',
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		color: '#fff',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		opacity: 0,
		visibility: 'hidden',
		transition: 'opacity 0.3s, visibility 0.3s',
		cursor: 'pointer',
	},
	imageContainerHover: {
		'&:hover $imageBackground': {
			opacity: 1,
			visibility: 'visible',
		},
	},
});
