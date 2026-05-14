export interface IDocument {
	id: string;
	serviceId: string;
	mimeType: string;
	name: string;
	description: string;
	type: string;
	lastEditedUtc: number;
	iconUrl: string;
	url: string;
	embedUrl: string;
	driveSuccess: boolean;
	driveError: string;
	sizeBytes: number;
	duration: number;
	parentId: string;
	isShared: boolean;
	organizationDisplayName: string;
}
