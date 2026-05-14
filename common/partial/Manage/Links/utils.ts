import showNotification from '@components/extras/showNotification';
import { signedUrlAPI } from '@lib/api/onbordingstep';

/**
 * Upload CSV file and return the filename with timestamp
 */
export const uploadCSVFile = async (file: File, uploadPath: string): Promise<string> => {
	const timestamp = Date.now();
	const originalName = file.name;
	const ext = originalName.substring(originalName.lastIndexOf('.'));
	const baseName = originalName.substring(0, originalName.lastIndexOf('.'));

	const fileName = `${baseName}_${timestamp}${ext}`;

	const uploadRes = await signedUrlAPI(`uploads/brands/${uploadPath}/${fileName}`, file);

	if (uploadRes?.code !== 200) {
		showNotification('Error', 'CSV upload failed. Please try again.');
		throw new Error('CSV upload failed');
	}

	return fileName;
};

/**
 * Check if form has empty links
 */
export const hasEmptyLinks = (links: string[]): boolean => {
	return links.some((link) => !link.trim());
};

/**
 * Check if form has any validation errors
 */
export const hasFormikErrors = (errors: any): boolean => {
	return Array.isArray(errors?.links) && errors.links.some(Boolean);
};
