// * Every first login from login page & logout
export function updateLastAuthChangeTime() {
	const lastAuthChangeTime = Date.now().toString();
	localStorage.setItem('lastAuthChangeTime', lastAuthChangeTime);
	sessionStorage.setItem('lastProcessedAuthChangeTime', lastAuthChangeTime);
}

// * Add this function to your application, ideally in the same file where brand switching happens
export function updateSelectedBrand() {
	// Store the brand in localStorage as before
	// localStorage.setItem('selectedBrand', JSON.stringify(brand));

	// Store the timestamp of this change
	const currentTime = Date.now().toString();
	localStorage.setItem('lastBrandChangeTime', currentTime);

	// Mark this tab as the "originator" of the change by storing the same timestamp
	// This will prevent this tab from reloading since the timestamps will match
	sessionStorage.setItem('lastProcessedBrandChangeTime', currentTime);
}

// Setting the timestamp in session when new window open so that it won't reload
export function updateTimeStampInSession() {
	// Check for brand changes
	const lastBrandChangeTime = localStorage.getItem('lastBrandChangeTime');
	const lastAuthChangeTime = localStorage.getItem('lastAuthChangeTime');
	if (lastBrandChangeTime)
		sessionStorage.setItem('lastProcessedBrandChangeTime', lastBrandChangeTime);
	if (lastAuthChangeTime)
		sessionStorage.setItem('lastProcessedAuthChangeTime', lastAuthChangeTime);
}
