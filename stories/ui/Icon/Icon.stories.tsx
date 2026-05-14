import type { Meta, StoryObj } from '@storybook/react';
import Icon from '@components/icon/Icon';

const meta: Meta<typeof Icon> = {
	title: 'UI/Icon/Icon',
	component: Icon,
	argTypes: {
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg', '2x', '3x', '4x', '5x', '6x', '7x', '8x', '9x', '10x'],
		},
		color: {
			control: 'select',
			options: [
				undefined,
				'primary',
				'secondary',
				'success',
				'info',
				'warning',
				'danger',
				'light',
				'dark',
			],
		},
		forceFamily: { control: 'select', options: [undefined, 'material', 'custom'] },
	},
	args: {
		icon: 'Add',
		size: 'lg',
	},
};

export default meta;
type Story = StoryObj<typeof Icon>;

export const Default: Story = {};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
			{(['sm', 'md', 'lg', '2x', '3x'] as const).map((size) => (
				<div key={size} style={{ textAlign: 'center' }}>
					<Icon icon='Star' size={size} />
					<div style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>{size}</div>
				</div>
			))}
		</div>
	),
};

export const Colors: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
			{(
				['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark'] as const
			).map((color) => (
				<div key={color} style={{ textAlign: 'center' }}>
					<Icon icon='Favorite' size='2x' color={color} />
					<div style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>{color}</div>
				</div>
			))}
		</div>
	),
};

export const CommonIcons: Story = {
	render: () => {
		const icons = [
			'Add',
			'Close',
			'Search',
			'Settings',
			'Edit',
			'Delete',
			'Check',
			'ArrowBack',
			'ArrowForward',
			'Home',
			'Person',
			'Notifications',
			'Info',
			'Warning',
			'Error',
			'CheckCircle',
			'Upload',
			'Download',
			'Refresh',
			'Visibility',
			'VisibilityOff',
			'ContentCopy',
			'Share',
			'MoreVert',
			'Menu',
			'Dashboard',
			'Group',
		];
		return (
			<div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
				{icons.map((icon) => (
					<div key={icon} style={{ textAlign: 'center', width: 72 }}>
						<Icon icon={icon} size='2x' />
						<div
							style={{
								fontSize: 10,
								color: '#6c757d',
								marginTop: 4,
								wordBreak: 'break-word',
							}}>
							{icon}
						</div>
					</div>
				))}
			</div>
		);
	},
};

export const MaterialFamily: Story = {
	render: () => {
		const icons = ['Add', 'Star', 'Favorite', 'ThumbUp', 'Send', 'AttachFile', 'Image', 'Link'];
		return (
			<div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
				{icons.map((icon) => (
					<div key={icon} style={{ textAlign: 'center', width: 72 }}>
						<Icon icon={icon} size='2x' forceFamily='material' />
						<div style={{ fontSize: 10, color: '#6c757d', marginTop: 4 }}>{icon}</div>
					</div>
				))}
			</div>
		);
	},
};
