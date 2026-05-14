import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

export function formatDuration(seconds: number): string {
	const hours: number = Math.floor(seconds / 3600);
	const minutes: number = Math.floor((seconds % 3600) / 60);
	const remainingSeconds: number = seconds % 60;

	if (Number.isNaN(seconds)) return '00:00';

	let formattedDuration: string = hours > 0 ? `${String(hours).padStart(2, '0')}:` : '';
	formattedDuration += `${String(minutes.toFixed(0)).padStart(2, '0')}:`;
	formattedDuration += String(remainingSeconds.toFixed(0)).padStart(2, '0');

	return formattedDuration;
}

/**
 * Returns a human-friendly time difference between a past timestamp and now (or a given time)
 * @param {number|string} [timestamp] - The past timestamp in ms (optional)
 * @param {number|string} [nowTs] - Optional "now" timestamp in ms for testing
 * @returns {string} e.g. "20 sec", "1 min", "1 hour 20 min"
 */
export function timeAgo(timestamp: number | string, nowTs?: number | string) {
	const now = dayjs(Number(nowTs) || Date.now());
	const past = dayjs(Number(timestamp) || now);
	const diffMs = now.diff(past);
	const diff = dayjs.duration(diffMs);

	const hours = Math.floor(diff.asHours());
	const minutes = diff.minutes();
	const seconds = diff.seconds();

	if (hours > 0 && minutes > 0) {
		return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} min`;
	}
	if (hours > 0) {
		return `${hours} hour${hours > 1 ? 's' : ''}`;
	}
	if (minutes > 0) {
		return `${minutes} min`;
	}
	return `${seconds} sec`;
}
