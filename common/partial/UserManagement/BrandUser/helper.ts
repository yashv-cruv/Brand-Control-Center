export const getBrandUsersColumn = (kind?: string) => [
	{ key: 'email', label: 'Email', isSort: true, style: { width: '30%' } },
	...(kind !== 'edit'
		? [{ key: 'role', label: 'User Role', isSort: false, style: { width: '20%' } }]
		: []),
	{ key: 'contact', label: 'Contact', isSort: false, style: { width: '20%' } },
	{ key: 'joined', label: 'Joined', isSort: false, style: { width: '20%' } },
	{ key: 'action', label: '', isSort: false, style: { width: '10%' } },
];
