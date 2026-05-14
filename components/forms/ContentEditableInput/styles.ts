import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const useInputStyles = createUseStyles({
	ceInput: {
		width: '100%',
		whiteSpace: 'pre-wrap',
		wordBreak: 'break-word',

		'&:empty:before': {
			content: 'attr(data-placeholder)',
			fontWeight: 500,
			color: COLORS.gray400,
			pointerEvents: 'none',
		},
	},
});
