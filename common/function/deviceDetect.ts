export default function deviceType() {
	if (typeof window !== 'undefined' && window.navigator && window.navigator.userAgent) {
		const { userAgent } = window.navigator;
		if (userAgent.match(/Android/i)) return 'Mobile';
		if (userAgent.match(/iPad/i)) return 'Desktop';
		if (userAgent.match(/iPhone|iPod/i)) return 'Mobile'; // iPad
		if (userAgent.match(/Windows Phone/i)) return 'Mobile';
		if (userAgent.match(/Mobile/i)) return 'Mobile';
	}
	return null;
}
