import { createUseStyles } from 'react-jss';
import { COLORS } from '@styles/colors';

export const useDropdownStyles = createUseStyles({
	dropdownContainer: {
		position: 'relative',
		display: 'inline-block',
		maxWidth: 528,
	},
	dropdown: {
		border: '1px solid rgba(222, 226, 230, 0.50)',
		padding: '0px 0px 0px',
		background: '#fff',
		zIndex: 9,
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.10)',
		borderRadius: '12px',
		marginTop: '4px',
		height: 'auto',
		overflowY: 'auto',
		// bottom: '100%',
	},
	dropDownBottom: {
		top: '100%',
	},
	dropDownTop: {
		bottom: '100%',
	},
	dropdownItem: {
		padding: '5px 12px',
		cursor: 'pointer',
		height: 35,
		borderRadius: '8px',
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
	subDropdown: {
		width: '100%',
		listStyle: 'none',
		position: 'absolute',
		border: '1px solid rgba(222, 226, 230, 0.50)',
		padding: '0px 0px 0px',
		background: '#fff',
		zIndex: 1,
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.10)',
		borderRadius: '12px',
		marginTop: '4px',
		left: `calc(100% + 10px)`,
		// top: '110px',
		// bottom: '100%',
		overflowY: 'auto',
		maxHeight: '300px',
		maxWidth: '300px',
	},
	subDropdownItem: {
		padding: '5px 12px',
		cursor: 'pointer',
		height: 35,
		alignItems: 'center',
		borderRadius: '8px',
		display: 'flex',
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
	hover: {
		display: 'block',
	},
	active: {
		backgroundColor: COLORS.light200,
		borderRadius: 8,
	},
});
