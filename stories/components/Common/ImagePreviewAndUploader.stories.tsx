import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ImagePreviewAndUploader from '@common/partial/ImageProcessing/ImagePreviewAndUploader';
import { CardLabel } from '@components/bootstrap/Card';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { Frame } from '../../_utils';

const meta: Meta<typeof ImagePreviewAndUploader> = {
	title: 'Components/Common/ImagePreviewAndUploader',
	component: ImagePreviewAndUploader,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof ImagePreviewAndUploader>;

// ── Favicon card demo — mirrors the exact usage in BrandElements ──────────────

export const ImagePreviewCard = ({
	imgPath = null,
	isDisabled = false,
	label = '',
	tooltipTitle = 'On browser tabs',
	containerWidth = 100,
	containerHeight = 100,
	fileDimension = '16 x 16',
}: {
	imgPath?: string | null;
	isDisabled?: boolean;
	label?: string;
	tooltipTitle?: string;
	containerWidth?: number;
	containerHeight?: number;
	fileDimension?: string;
}) => {
	const [faviconUrl, setFaviconUrl] = useState<string | null>(imgPath);
	return (
		<div className='col-auto'>
			{label && (
				<CardLabel className='fw-semibold mb-3'>
					<small className='text-gray-900'>{label}</small>
					<Tooltips
						title={tooltipTitle}
						className='mb-2 opacity-100'
						flip={['top', 'right']}>
						<Icon icon='InfoOutline' size='lg' className='ms-1 text-gray-600' />
					</Tooltips>
				</CardLabel>
			)}

			<div
				className='p-0 border-radius-8 position-relative'
				style={{
					width: containerWidth,
					height: containerHeight,
					border: '1px solid #dee2e6',
				}}>
				<ImagePreviewAndUploader
					imgPath={faviconUrl}
					width='100%'
					height='100%'
					radius='8px'
					overlay
					isDisabled={isDisabled}
					icon={false}
					aspectRatio={1}
					targetFileName='brandFavicon'
					modalTitle={label}
					themeColor='light'
					isModalOpen
					onUploadUrlCreate={({ fileUrl }) => setFaviconUrl(fileUrl)}
					onRemoveImage={() => setFaviconUrl(null)}
				/>
			</div>

			<p className='text-gray-600 mb-0 small mt-3'>
				File type: .jpg, .png, .jpeg
				<br />
				File dimension: {fileDimension}
			</p>
		</div>
	);
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<ImagePreviewCard
			imgPath={null}
			isDisabled={false}
			label='Favicon'
			tooltipTitle='On browser tabs'
			containerWidth={100}
			containerHeight={100}
			fileDimension='16 x 16'
		/>
	),
};

export const WithImage: Story = {
	render: () => (
		<Frame>
			<ImagePreviewCard
				imgPath='https://media.qa.begenuin.com/uploads/brands/favicon/cordeliacruises_favicon_1755750936.png'
				label='Favicon'
				tooltipTitle='On browser tabs'
				containerWidth={100}
				containerHeight={100}
				fileDimension='16 x 16'
			/>
		</Frame>
	),
};
