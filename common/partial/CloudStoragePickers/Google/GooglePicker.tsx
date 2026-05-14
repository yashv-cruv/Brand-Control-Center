'use client';

import { videoMimeTypes } from '@lib/file-extensions';
import React, { type ReactElement, useEffect, useRef } from 'react';
import { cleanupPicker, getTokenFromSession, saveTokenToSession } from './helpers';
import { IDocument } from './types';

declare global {
	interface Window {
		gapi: any;
		google: any;
	}
}

interface IGoogleFilePicker {
	children: ReactElement;
	options?: {
		multiSelect?: boolean;
	};
	selectFiles: (documents: IDocument[]) => void;
}

const GoogleFilePicker = ({ children, options, selectFiles }: IGoogleFilePicker) => {
	const mergedOptions = {
		multiSelect: options?.multiSelect ?? false,
	};

	const pickerReadyRef = useRef(false);

	// 1. Load the Google API scripts
	useEffect(() => {
		const loadScripts = async () => {
			if (window.gapi && window.google?.picker) {
				pickerReadyRef.current = true;
				return;
			}

			// Load GAPI
			await new Promise<void>((resolve) => {
				const script = document.createElement('script');
				script.src = 'https://apis.google.com/js/api.js';
				script.onload = () => {
					window.gapi.load('picker', () => resolve());
				};
				script.onerror = (error) => console.log('script_1_error::', error);
				document.body.appendChild(script);
			});

			// Load Google Identity Services
			await new Promise<void>((resolve) => {
				const script = document.createElement('script');
				script.src = 'https://accounts.google.com/gsi/client';
				script.onload = () => resolve();
				script.onerror = (error) => console.log('script_2_error::', error);
				document.body.appendChild(script);
			});

			pickerReadyRef.current = true;
		};

		loadScripts();
	}, []);

	// 3. Create the Picker
	const createPicker = (token: string) => {
		if (!pickerReadyRef.current) return;

		const view = new window.google.picker.View(window.google.picker.ViewId.DOCS);
		view.setMimeTypes(videoMimeTypes); // Configure the View to filter the file list

		const builder = new window.google.picker.PickerBuilder()
			.enableFeature(window.google.picker.Feature.NAV_HIDDEN)
			.setAppId(process.env.NEXT_PUBLIC_GOOGLE_APP_ID!)
			.setOAuthToken(token)
			.addView(view)
			.setCallback((data: any) => {
				if (data.action === window.google.picker.Action.PICKED) {
					// Now "docs" is an array of all selected files
					const documents = data[window.google.picker.Response.DOCUMENTS];

					// Return selected files
					selectFiles(documents);

					// Remove picker tags from DOM
					cleanupPicker();
				}

				// Remove picker tags from DOM
				if (data.action === window.google.picker.Action.CANCEL) {
					cleanupPicker();
				}
			});

		// Enabled features conditionally
		if (mergedOptions.multiSelect) {
			builder.enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED);
		}

		const picker = builder.build();
		picker.setVisible(true);
	};

	// 2. Handle Authentication
	const handleAuth = () => {
		const existingToken = getTokenFromSession();
		if (existingToken) {
			createPicker(existingToken);
			return;
		}

		const tokenClient = window.google.accounts.oauth2.initTokenClient({
			client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
			scope: 'https://www.googleapis.com/auth/drive.file',
			callback: (response: any) => {
				if (response.access_token) {
					createPicker(response.access_token);
					saveTokenToSession(response.access_token);
				}
			},
		});
		tokenClient.requestAccessToken();
	};

	return React.cloneElement(children, { onClick: handleAuth });
};

export { GoogleFilePicker };
