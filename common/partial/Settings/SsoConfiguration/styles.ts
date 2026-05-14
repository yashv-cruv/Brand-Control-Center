import { createUseStyles } from 'react-jss';

export const inputFieldStyles = createUseStyles({
	secretInput: {
		position: 'relative',
		'& .eye-icon': {
			position: 'absolute',
			right: '16px',
			top: '33px',
			background: 'transparent',
			cursor: 'pointer',
			width: '20px',
			height: '20px',
		},
	},
	paramsInput: {
		'& .react-tagsinput': {
			minHeight: '80px !important',
		},
	},
});
