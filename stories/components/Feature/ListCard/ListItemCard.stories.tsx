import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListItemCard } from '@common/partial/Manage/Links/ListSidebar/ListItemCard';
import type { TListVariant } from '@common/partial/Manage/Links/types';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof ListItemCard> = {
	title: 'Components/Feature/ListCard/Manage Links',
	component: ListItemCard,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof ListItemCard>;

const VARIANTS: Array<{ variant: TListVariant; title: string }> = [
	{ variant: 'all', title: 'All Links' },
	{ variant: 'blocked', title: 'Blocked Links' },
	{ variant: 'blocked-domains', title: 'Blocked Domains' },
	{ variant: 'custom', title: 'My Custom List' },
];

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<Frame width={320}>
			<ListItemCard
				item={{ id: '1', title: 'All Links' }}
				isActive={false}
				variant='all'
				menuAction={() => {}}
			/>
		</Frame>
	),
};

export const Active: Story = {
	render: () => (
		<Frame width={320}>
			<ListItemCard
				item={{ id: '1', title: 'All Links' }}
				isActive
				variant='all'
				menuAction={() => {}}
			/>
		</Frame>
	),
};

export const AllVariants: Story = {
	render: () => (
		<Stack width={320}>
			{VARIANTS.map(({ variant, title }) => (
				<ListItemCard
					key={variant}
					item={{ id: variant, title }}
					isActive={false}
					variant={variant}
					menuAction={() => {}}
					canEdit={variant === 'custom'}
				/>
			))}
		</Stack>
	),
};

export const AllVariantsActive: Story = {
	render: () => (
		<Stack width={320}>
			{VARIANTS.map(({ variant, title }) => (
				<ListItemCard
					key={variant}
					item={{ id: variant, title }}
					isActive
					variant={variant}
					menuAction={() => {}}
					canEdit={variant === 'custom'}
				/>
			))}
		</Stack>
	),
};

export const CustomWithEditEnabled: Story = {
	render: () => {
		const [lastAction, setLastAction] = useState<string | null>(null);
		return (
			<Stack width={320}>
				<ListItemCard
					item={{ id: 'c1', title: 'My Custom List' }}
					isActive={false}
					variant='custom'
					menuAction={(id) => setLastAction(id)}
					canEdit
				/>
				{lastAction && (
					<p style={{ fontSize: 13, margin: 0, color: '#555' }}>
						Action triggered: <strong>{lastAction}</strong>
					</p>
				)}
			</Stack>
		);
	},
};

export const CustomEditDisabled: Story = {
	render: () => (
		<Frame width={320}>
			<ListItemCard
				item={{ id: 'c2', title: 'Read-only Custom List' }}
				isActive={false}
				variant='custom'
				menuAction={() => {}}
				canEdit={false}
			/>
		</Frame>
	),
};

export const LongTitle: Story = {
	render: () => (
		<Frame width={320}>
			<ListItemCard
				item={{
					id: 'lt',
					title: 'This is a very long list title that should be truncated with ellipsis overflow clamp',
				}}
				isActive={false}
				variant='custom'
				menuAction={() => {}}
				canEdit
			/>
		</Frame>
	),
};

export const Interactive: Story = {
	render: () => {
		const [activeId, setActiveId] = useState('1');
		return (
			<Stack width={320}>
				{VARIANTS.map(({ variant, title }, i) => (
					<div
						key={variant}
						onClick={() => setActiveId(String(i + 1))}
						style={{ cursor: 'pointer' }}>
						<ListItemCard
							item={{ id: String(i + 1), title }}
							isActive={activeId === String(i + 1)}
							variant={variant}
							menuAction={() => {}}
							canEdit={variant === 'custom'}
						/>
					</div>
				))}
			</Stack>
		);
	},
};
