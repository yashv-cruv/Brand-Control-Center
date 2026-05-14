export const getBlobOrImage = async (imageUrl: string) => {
	let blob: Blob;
	// Check if the URL is a data URL
	if (imageUrl.startsWith('data:')) {
		// Handle data URLs without using fetch
		const arr = imageUrl.split(',');
		const mime = arr[0].match(/:(.*?);/)?.[1];
		const bstr = atob(arr[1]);
		let n = bstr.length;
		const u8arr = new Uint8Array(n);

		while (n--) {
			u8arr[n] = bstr.charCodeAt(n);
		}

		blob = new Blob([u8arr], { type: mime });
	} else {
		// For regular URLs, use fetch (which is allowed by CSP)
		const response = await fetch(imageUrl);
		if (!response.ok) {
			throw new Error(`Failed to fetch image: ${response.statusText}`);
		}
		blob = await response.blob();
	}
	return blob;
};
