export const createNewRow = (
	tableColumnsByService: Record<string, Record<string, any[]>>,
	activeTab: string,
	selectProvider: string,
	outboundDetails: Record<string, any>,
) => {
	const tableColumns = tableColumnsByService?.[activeTab]?.[selectProvider];

	if (!Array.isArray(tableColumns)) {
		console.error(
			`tableColumns is undefined or not an array for activeTab: ${activeTab}, selectProvider: ${selectProvider}`,
		);
		return [];
	}

	return [
		Object.fromEntries(
			tableColumns
				.filter((col) => col.key !== 'actions')
				.map((col) => [col.key, outboundDetails?.[activeTab]?.[col.key]]),
		),
	];
};
