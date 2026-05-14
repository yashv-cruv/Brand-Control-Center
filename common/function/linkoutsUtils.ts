/**
 * Updates the first link's properties based on the form data and new image path.
 *
 * @param formData - Data containing the new URL and title for the link.
 * @param newImagePath - New image path to update in the first link (can be null).
 * @param linkoutsDetails - The full object containing linkouts details including links.
 * @returns Updated array of links with the first link updated.
 */

export function updateFirstLink(
	formData: any,
	newImagePath: string | null,
	linkoutsDetails: any,
): any[] {
	const { url, linkTitle } = formData;
	const firstLink = linkoutsDetails?.links?.[0];

	if (!firstLink) return [];

	return linkoutsDetails.links.map((link: any, index: number) =>
		index === 0
			? {
					...link,
					link: url,
					image: newImagePath,
					title: linkTitle,
					position: firstLink.position,
			  }
			: link,
	);
}

/**
 * @param links - The list of links with potential relative or absolute image URLs.
 * @returns Updated list of links with image URLs modified.
 */

export function updateImageLinks(links: any[]): any[] {
	const mediaUrl = process.env.NEXT_PUBLIC_MEDIA_URL;

	if (!links?.length) return [];

	return links.map((link) => {
		const { image } = link;

		// eslint-disable-next-line no-nested-ternary
		const updatedImage = image
			? image.startsWith('https://')
				? image
				: `${mediaUrl}/uploads/linkouts/${image}`
			: null;

		return { ...link, image: updatedImage };
	});
}
