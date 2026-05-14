import { createUseStyles } from 'react-jss';

export const useThumbnailPreviewStyles = createUseStyles({
	videoPreviewContainer: {
		width: '180px',
		aspectRatio: 9 / 16,
		borderRadius: '12px',
		overflow: 'hidden',

		'& video': {
			width: '100%',
			height: '100%',
		},
	},
});

export const useThumbnailSliderStyles = createUseStyles({
	thumbnailsSliderContainer: {
		position: 'relative',
		width: '394px',
	},
	thumbnailsList: {
		'& .thumbnail-list': {
			position: 'absolute',
			width: '100%',
			display: 'flex',
			justifyContent: 'start',
			userSelect: 'none',
			borderRadius: '8px',
			minHeight: '100px',
			overflow: 'hidden',
			flexDirection: 'row',

			img: {
				aspectRatio: 9 / 16,
			},
		},
	},

	thumbnailSlider: {
		userSelect: 'none',
		borderRadius: '8px',
		width: '100%',
		height: '100px',
		position: 'absolute',
	},
	thumbnailSliderOverlay: {
		position: 'absolute',
		height: '118px',
		top: '-10px',
		cursor: 'pointer',
		borderRadius: '8px',
		border: '2px solid #fff',
		overflow: 'hidden',

		'& video': {
			width: '100%',
			height: '100%',
			// borderRadius: '8px',
		},
	},
});
