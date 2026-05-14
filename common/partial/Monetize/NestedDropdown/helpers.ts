import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';
import { ParsedDropdownKeys } from './types';

export const useStyles = createUseStyles({
	dropdownBtn: {
		'&:first-child:active, &.btn.show': {
			borderColor: 'transparent !important',
		},
	},
	listItem: {
		minHeight: '32px',
		'&:hover': {
			backgroundColor: COLORS.blue200,
			color: COLORS.primary,
		},
	},
});

export const DEFAULT_CONFIG = { query: '', page: 1 };

export function parsedDropdownData(data: any, keys: ParsedDropdownKeys) {
	return data.map((items: any) => ({
		id: items[keys.id],
		name: items[keys.name],
		...(keys.avatarImage && { avatarImage: items[keys.avatarImage] }),
		...(keys.parentId && { parentId: items[keys.parentId] }),
	}));
}
