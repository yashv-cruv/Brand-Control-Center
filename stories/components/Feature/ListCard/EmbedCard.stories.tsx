import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import EmbedCard from '@common/partial/Embed/EmbedCard';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof EmbedCard> = {
	title: 'Components/Feature/ListCard/Onsite Embed Card',
	component: EmbedCard,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof EmbedCard>;

// ── Sample data ───────────────────────────────────────────────────────────────

const BASE = {
	_id: 'e1',
	name: 'Homepage Embed',
	style: 'standard_wall',
	type: 'brand_feed',
	brand_id: 1,
	customization: {},
	__v: 0,
	is_live: false,
	is_default: false,
};

const TYPES: Array<{ type: string; label: string }> = [
	{ type: 'brand_feed', label: 'Brand Feed Embed' },
	{ type: 'community_feed', label: 'Community Feed Embed' },
	{ type: 'group_feed', label: 'Group Feed Embed' },
];

const STYLES: Array<{ style: string; label: string }> = [
	{ style: 'standard_wall', label: 'Standard Wall' },
	{ style: 'feed', label: 'Feed Style' },
	{ style: 'carousel', label: 'Carousel Style' },
];

// ── Shared wrapper ────────────────────────────────────────────────────────────

type DemoProps = {
	embed?: Record<string, any>;
	selected?: boolean;
};

const Demo = ({ embed = {}, selected = false }: DemoProps) => {
	const item = { ...BASE, ...embed };
	const [selectedId, setSelectedId] = useState(selected ? item._id : '');
	return (
		<Frame width={360}>
			<EmbedCard
				embed={item as any}
				selectedEmbed={selectedId}
				setSelectedEmbed={setSelectedId}
				setDeleteItemModal={() => {}}
				setIsDeleteModalOpen={() => {}}
			/>
		</Frame>
	);
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <Demo />,
};

export const Selected: Story = {
	render: () => <Demo selected />,
};

export const LiveBadge: Story = {
	render: () => <Demo embed={{ is_live: true }} />,
};

export const LiveAndSelected: Story = {
	render: () => <Demo embed={{ is_live: true }} selected />,
};

export const DefaultEmbed: Story = {
	render: () => (
		<Demo embed={{ is_default: true, name: 'Default Embed (Duplicate shown, no Delete)' }} />
	),
};

export const AllTypes: Story = {
	render: () => (
		<Stack width={360}>
			{TYPES.map(({ type, label }, i) => (
				<EmbedCard
					key={type}
					embed={{ ...BASE, _id: `t${i}`, name: label, type } as any}
					selectedEmbed=''
					setSelectedEmbed={() => {}}
					setDeleteItemModal={() => {}}
					setIsDeleteModalOpen={() => {}}
				/>
			))}
		</Stack>
	),
};

export const AllStyles: Story = {
	render: () => (
		<Stack width={360}>
			{STYLES.map(({ style, label }, i) => (
				<EmbedCard
					key={style}
					embed={{ ...BASE, _id: `s${i}`, name: label, style } as any}
					selectedEmbed=''
					setSelectedEmbed={() => {}}
					setDeleteItemModal={() => {}}
					setIsDeleteModalOpen={() => {}}
				/>
			))}
		</Stack>
	),
};

export const LongName: Story = {
	render: () => (
		<Demo
			embed={{
				name: 'This is a very long embed name that should be truncated with ellipsis overflow',
			}}
		/>
	),
};

export const Interactive: Story = {
	render: () => {
		const [selectedId, setSelectedId] = useState('e1');
		const [lastDelete, setLastDelete] = useState<string | null>(null);

		const items = [
			{
				...BASE,
				_id: 'e1',
				name: 'Brand Feed — Standard Wall',
				type: 'brand_feed',
				style: 'standard_wall',
			},
			{
				...BASE,
				_id: 'e2',
				name: 'Community Feed — Feed',
				type: 'community_feed',
				style: 'feed',
				is_live: true,
			},
			{
				...BASE,
				_id: 'e3',
				name: 'Default Group Embed',
				type: 'group_feed',
				style: 'carousel',
				is_default: true,
			},
		];

		return (
			<Stack width={360}>
				{items.map((item) => (
					<EmbedCard
						key={item._id}
						embed={item as any}
						selectedEmbed={selectedId}
						setSelectedEmbed={setSelectedId}
						setDeleteItemModal={({ id }) => setLastDelete(id)}
						setIsDeleteModalOpen={() => {}}
					/>
				))}
				{lastDelete && (
					<p style={{ fontSize: 13, margin: 0, color: '#555' }}>
						Delete requested for: <strong>{lastDelete}</strong>
					</p>
				)}
			</Stack>
		);
	},
};
