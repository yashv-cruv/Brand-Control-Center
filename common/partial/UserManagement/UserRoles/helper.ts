import { createUseStyles } from 'react-jss';

export const userRolesColumns = [
	{ key: 'role', label: 'Name', isSort: true },
	{ key: 'description', label: 'Description', isSort: false },
	{ key: 'no_of_users', label: 'Users', isSort: false },
	{ key: 'action', label: '', action: false },
];

export const assignedUsersColumns = [
	{ key: 'email', label: 'Email', isSort: true },
	{ key: 'contact', label: 'Contact', isSort: false },
	{ key: 'joined', label: 'Joined', isSort: false },
	{ key: 'action', label: '', action: false },
];

export const useManageUserRolesTableStyles = createUseStyles({
	dropdown: {
		'& .dropdown-menu.show': {
			zIndex: 4,
		},
	},
});
