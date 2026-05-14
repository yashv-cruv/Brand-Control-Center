export function formatDate(dateString: string, format: 'DD MMM, YYYY') {
	const date = new Date(dateString);
	const day = String(date.getDate()).padStart(2, '0'); // Local time zone date
	const month = date.toLocaleString('en-US', { month: 'short' }); // Local time zone month
	const year = date.getFullYear(); // Local time zone year

	if (format === 'DD MMM, YYYY') {
		return `${day} ${month}, ${year}`;
	}
	return `${day} ${month}, ${year}`;
}
