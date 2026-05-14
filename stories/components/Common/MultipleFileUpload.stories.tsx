import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MultipleFileUpload from '@components/MultipleFileUpload';
import { Frame } from '../../_utils';

const meta: Meta<typeof MultipleFileUpload> = {
	title: 'Components/Common/MultipleFileUpload',
	component: MultipleFileUpload,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof MultipleFileUpload>;

export const Default: Story = {
	render: () => {
		const [files, setFiles] = useState<any[]>([]);
		return (
			<Frame width={600}>
				<MultipleFileUpload
					types={['JPG', 'PNG', 'PDF', 'csv']}
					maxFileSize={5}
					uploadPath='uploads/demo/'
					showSampleFile={false}
					uploadedFiles={files}
					onFileAdd={setFiles}
				/>
			</Frame>
		);
	},
};

export const WithSampleFile: Story = {
	render: () => {
		const [files, setFiles] = useState<any[]>([]);
		return (
			<Frame width={600}>
				<MultipleFileUpload
					types={['csv']}
					maxFileSize={10}
					uploadPath='uploads/csv/'
					showSampleFile
					uploadedFiles={files}
					onFileAdd={setFiles}
				/>
			</Frame>
		);
	},
};

export const Disabled: Story = {
	render: () => (
		<Frame width={600}>
			<MultipleFileUpload
				types={['JPG', 'PNG']}
				maxFileSize={5}
				uploadPath='uploads/demo/'
				showSampleFile={false}
				uploadedFiles={[]}
				onFileAdd={() => {}}
				isDisabled
			/>
		</Frame>
	),
};

export const WithPreloadedFiles: Story = {
	render: () => {
		const preloaded = [
			{
				timeStampName: 'report_2025_1234567890.pdf',
				file: {
					name: 'report_2025.pdf',
					size: 204800,
					type: 'application/pdf',
					lastModified: Date.now(),
					lastModifiedDate: new Date(),
					webkitRelativePath: '',
				},
			},
			{
				timeStampName: 'data_export_1234567890.csv',
				file: {
					name: 'data_export.csv',
					size: 51200,
					type: 'text/csv',
					lastModified: Date.now(),
					lastModifiedDate: new Date(),
					webkitRelativePath: '',
				},
			},
		];
		const [files, setFiles] = useState<any[]>(preloaded);
		return (
			<Frame width={600}>
				<MultipleFileUpload
					types={['JPG', 'PNG', 'PDF', 'csv']}
					maxFileSize={5}
					uploadPath='uploads/demo/'
					showSampleFile={false}
					uploadedFiles={files}
					onFileAdd={setFiles}
					onRemoveFile={() => {}}
				/>
			</Frame>
		);
	},
};
