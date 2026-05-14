export const TableColumns = [
	{ key: 'name', label: 'Name', sort: true },
	{ key: 'type', label: 'Type', sort: true },
	{ key: 'description', label: 'Description', sort: false },
	{ key: 'action', label: '', action: true, sort: false },
];

export type TSort = {
	key: string;
	direction: string | null;
};
