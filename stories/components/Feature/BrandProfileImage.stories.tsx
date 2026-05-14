import type { Meta, StoryObj } from '@storybook/react';
import BrandProfileImage from '@components/BrandProfileImage';
import { Stack } from '../../_utils';

// Note: file upload + crop triggers signedUrlAPI — won't upload in Storybook.
// Stories show display states: empty, with image, disabled, overlay.

const meta: Meta<typeof BrandProfileImage> = {
	title: 'Components/Feature/BrandProfileImage',
	component: BrandProfileImage,
};
export default meta;
type Story = StoryObj<typeof BrandProfileImage>;

const sampleImg = 'https://i.pravatar.cc/150?img=32';

export const Default: Story = {
	render: () => (
		<BrandProfileImage modalTitle='Upload Profile Image' onFileCropImg={() => {}} isModalOpen />
	),
};

export const WithImage: Story = {
	render: () => (
		<BrandProfileImage
			modalTitle='Edit Profile Image'
			imgPath={sampleImg}
			onFileCropImg={() => {}}
			isModalOpen
		/>
	),
};

export const WithOverlay: Story = {
	render: () => (
		<BrandProfileImage
			modalTitle='Edit Profile Image'
			imgPath={sampleImg}
			overlay
			overlayRadius='50%'
			icon
			onFileCropImg={() => {}}
			isModalOpen
		/>
	),
};

export const Disabled: Story = {
	render: () => (
		<BrandProfileImage
			modalTitle='Profile Image'
			imgPath={sampleImg}
			isDisabled
			onFileCropImg={() => {}}
			isModalOpen
		/>
	),
};

export const CustomSize: Story = {
	render: () => (
		<Stack gap='1.5rem'>
			<BrandProfileImage
				modalTitle='Small'
				width='60px'
				height='60px'
				onFileCropImg={() => {}}
				isModalOpen
			/>
			<BrandProfileImage
				modalTitle='Medium'
				width='100px'
				height='100px'
				imgPath={sampleImg}
				onFileCropImg={() => {}}
				isModalOpen
			/>
			<BrandProfileImage
				modalTitle='Large'
				width='150px'
				height='150px'
				imgPath={sampleImg}
				radius='12px'
				onFileCropImg={() => {}}
				isModalOpen
			/>
		</Stack>
	),
};

export const ThemeColors: Story = {
	render: () => (
		<Stack gap='1.5rem'>
			<BrandProfileImage
				modalTitle='Info'
				themeColor='info'
				onFileCropImg={() => {}}
				isModalOpen
			/>
			<BrandProfileImage
				modalTitle='Gray'
				themeColor='gray'
				onFileCropImg={() => {}}
				isModalOpen
			/>
			<BrandProfileImage
				modalTitle='Light'
				themeColor='light'
				onFileCropImg={() => {}}
				isModalOpen
			/>
		</Stack>
	),
};
