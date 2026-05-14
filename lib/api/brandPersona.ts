import axios from 'axios';
import api from '../axios-middleware';
import routes from '../constants';

export async function suggestPersonaAPI() {
	return api
		.get(routes.suggestPersona)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function downloadFile(fileUrl: any) {
	try {
		// Check if fileUrl is a valid URL
		if (!fileUrl || typeof fileUrl !== 'string') {
			throw new Error('Invalid file URL');
		}

		// Fetch the file using Axios
		const response = await axios({
			url: fileUrl,
			method: 'GET',
			responseType: 'blob', // Important for downloading files
		});

		// Check if request was successful
		if (response.status !== 200) {
			throw new Error(`Failed to fetch file: ${response.statusText}`);
		}

		// Create Blob URL
		const blobUrl = window.URL.createObjectURL(response.data);

		// Create anchor element
		const link = document.createElement('a');
		link.href = blobUrl;

		// Extract filename from URL
		const filename = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);

		// Set download attribute
		link.setAttribute('download', filename);

		// Append link to document body
		document.body.appendChild(link);

		// Trigger download
		link.click();

		// Clean up
		document.body.removeChild(link);
		window.URL.revokeObjectURL(blobUrl);
	} catch (error) {
		// Log and handle errors
		console.error('Error downloading file:', error);
	}
}
