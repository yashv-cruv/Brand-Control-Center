import type { Meta, StoryObj } from '@storybook/react';
import Avatar, { AvatarGroup } from '@components/Avatar';

const PLACEHOLDER =
	'data:image/png;base64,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';

const meta: Meta<typeof Avatar> = {
	title: 'Components/Common/Avatar',
	component: Avatar,
	argTypes: {
		size: { control: { type: 'range', min: 16, max: 200, step: 4 } },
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
		border: { control: { type: 'number', min: 0, max: 8 } },
		rounded: {
			control: 'select',
			options: [undefined, 0, 1, 2, 3, 'pill', 'circle'],
		},
		shadow: { control: 'select', options: [undefined, 'none', 'sm', 'md', 'lg'] },
	},
	args: {
		src: PLACEHOLDER,
		size: 48,
	},
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {};

export const WithName: Story = {
	args: {
		src: PLACEHOLDER,
		userName: 'John Doe',
		size: 48,
	},
};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
			{[24, 32, 48, 64, 96].map((size) => (
				<Avatar key={size} src={PLACEHOLDER} size={size} userName={`Size ${size}`} />
			))}
		</div>
	),
};

export const Colors: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Avatar key={color} src={PLACEHOLDER} size={48} color={color} />
				),
			)}
		</div>
	),
};

export const WithBorder: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
			{([1, 2, 3] as const).map((border) => (
				<Avatar
					key={border}
					src={PLACEHOLDER}
					size={48}
					border={border}
					borderColor='primary'
				/>
			))}
		</div>
	),
};

export const Group: Story = {
	render: () => (
		<AvatarGroup size={40}>
			<Avatar src={PLACEHOLDER} userName='Alice' />
			<Avatar src={PLACEHOLDER} userName='Bob' />
			<Avatar src={PLACEHOLDER} userName='Carol' />
			<Avatar src={PLACEHOLDER} userName='Dave' />
			<Avatar src={PLACEHOLDER} userName='Eve' />
		</AvatarGroup>
	),
};
