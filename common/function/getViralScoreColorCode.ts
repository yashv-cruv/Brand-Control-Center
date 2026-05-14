export function getViralScoreColorCode(score: number | null): string {
	if (typeof score !== 'number') return 'text-danger';

	if (score >= 80) {
		return 'text-success';
	}
	if (score >= 70) {
		return 'text-success';
	}
	if (score >= 60) {
		return 'text-gray-600';
	}
	if (score >= 50) {
		return 'text-gray-600';
	}
	if (score >= 40) {
		return 'text-danger';
	}
	return 'text-danger';
}
