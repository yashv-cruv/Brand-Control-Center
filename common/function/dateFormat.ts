import dayjs from 'dayjs';

// ISO 8601 format with timezone
export const formatToFullISOWithOffset = (value: string | Date): string => {
	const date = dayjs(value);

	const offsetMinutes = date.utcOffset();
	const offsetHours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, '0');
	const offsetMins = String(Math.abs(offsetMinutes) % 60).padStart(2, '0');
	const offsetSign = offsetMinutes >= 0 ? '+' : '-';
	const offset = `${offsetSign}${offsetHours}:${offsetMins}`;

	return `${date.format('YYYY-MM-DDTHH:mm:ss.SSS')}${offset}`;
};
