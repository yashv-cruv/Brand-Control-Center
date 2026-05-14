export function getUploadPathForFile(name: string, targetFileName: string): string {
	const uploadPaths: Record<string, string> = {
		brandFavicon: 'uploads/brands/favicon/',
		brandProfileLogo: 'uploads/brands/logo/',
		brandWebLogo: 'uploads/brands/web_logo/',
		sloganImage: 'uploads/brands/slogan_image/',
		webPreviewImage: 'uploads/brands/preview_image/',
		communityProfile: 'uploads/profile_images/community/',
		communityBanner: 'uploads/community/banner/',
		dsCommunityProfile: 'ds-bcc-social/community/profile/',
		linkouts: 'uploads/linkouts/',
	};

	const uploadDirectory = uploadPaths[targetFileName] || '';

	return `${uploadDirectory}${name}`;
}
