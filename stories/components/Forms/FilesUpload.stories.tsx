import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import FilesUpload from '@components/post-onboard/FilesUpload';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof FilesUpload> = {
	title: 'Components/Forms/FilesUpload',
	component: FilesUpload,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof FilesUpload>;

const DropZone = ({ label = 'Drop files here or click to upload' }: { label?: string }) => (
	<div
		style={{
			border: '2px dashed var(--bs-primary)',
			borderRadius: 8,
			padding: '2rem',
			textAlign: 'center',
			cursor: 'pointer',
			color: 'var(--bs-primary)',
		}}>
		{label}
	</div>
);

export const Default: Story = {
	render: () => {
		const [file, setFile] = useState<any>(null);
		return (
			<Frame>
				<FilesUpload
					types={['JPG', 'PNG', 'PDF']}
					maxFileSize={5}
					setUploadedFile={setFile}>
					<DropZone />
				</FilesUpload>
				{file && (
					<small style={{ display: 'block', marginTop: '0.5rem' }}>
						Selected: {file.name}
					</small>
				)}
			</Frame>
		);
	},
};

export const ImagesOnly: Story = {
	render: () => {
		const [file, setFile] = useState<any>(null);
		return (
			<Frame>
				<FilesUpload
					types={['JPG', 'PNG', 'GIF', 'WEBP']}
					maxFileSize={2}
					setUploadedFile={setFile}>
					<DropZone label='Drop image here (JPG, PNG, GIF, WEBP — max 2MB)' />
				</FilesUpload>
				{file && (
					<small style={{ display: 'block', marginTop: '0.5rem' }}>
						Selected: {file.name}
					</small>
				)}
			</Frame>
		);
	},
};

export const Disabled: Story = {
	render: () => (
		<Frame>
			<div style={{ pointerEvents: 'none', opacity: 0.5 }}>
				<FilesUpload
					types={['JPG', 'PNG']}
					maxFileSize={5}
					setUploadedFile={() => {}}
					fieldDisabled>
					<DropZone label='Upload disabled' />
				</FilesUpload>
			</div>
		</Frame>
	),
};

export const WithSuccessCallback: Story = {
	render: () => {
		const [uploaded, setUploaded] = useState(false);
		return (
			<Stack gap='0.5rem'>
				<FilesUpload
					types={['JPG', 'PNG', 'PDF']}
					maxFileSize={10}
					setUploadedFile={() => {}}
					onSuccess={() => setUploaded(true)}>
					<DropZone />
				</FilesUpload>
				{uploaded && (
					<small style={{ color: 'var(--bs-success)' }}>
						File uploaded successfully!
					</small>
				)}
			</Stack>
		);
	},
};
