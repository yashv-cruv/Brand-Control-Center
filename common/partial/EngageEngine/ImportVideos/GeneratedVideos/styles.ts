import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const useVideoItemStyles = createUseStyles({
	stickyHeader: {
		top: '-20px',
	},
	videoItem: {
		'& .video-thumbnail': {
			width: '120px',
			height: '80px',
			position: 'relative',
			borderRadius: '8px',
			overflow: 'clip',
			flexShrink: 0,

			'& img': {
				width: '100%',
				height: '100%',
			},

			'& .source-icon': {
				position: 'absolute',
				bottom: '4px',
				right: '4px',
			},
		},

		'& .video-item-expand': {
			padding: '12px',
		},
	},
	videosListContainer: {
		minHeight: '440px',
	},
});

export const useGeneratedClipCardStyles = createUseStyles(() => {
	return {
		container: {
			'& :hover': {
				borderColor: `${COLORS.primary} !important`,
			},
		},
	};
});
