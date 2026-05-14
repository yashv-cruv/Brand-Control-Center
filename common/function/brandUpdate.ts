// ! Deprecated (Moved into ./common/auth/index.ts)
// Add this function to your application, ideally in the same file where brand switching happens
export const updateSelectedBrand = (brand?: any) => {
	// Store the brand in localStorage as before
	// localStorage.setItem('selectedBrand', JSON.stringify(brand));

	// Store the timestamp of this change
	const currentTime = Date.now().toString();
	localStorage.setItem('lastBrandChangeTime', currentTime);

	// Mark this tab as the "originator" of the change by storing the same timestamp
	// This will prevent this tab from reloading since the timestamps will match
	sessionStorage.setItem('lastProcessedBrandChangeTime', currentTime);
};
