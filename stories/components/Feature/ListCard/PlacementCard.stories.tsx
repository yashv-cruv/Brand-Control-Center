import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PlacementCard from '@common/partial/Grow/Placement/PlacementCard';

const meta: Meta<typeof PlacementCard> = {
	title: 'Components/Feature/ListCard/Onsite Placement Card',
	component: PlacementCard,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof PlacementCard>;

// ── Sample data ───────────────────────────────────────────────────────────────

const BASE = {
	_id: 'p1',
	name: 'Homepage Banner',
	no_of_styles: 3,
	type: 'carousel',
	is_live: false,
	is_custom: false,
};

const PLACEMENTS = [
	{ ...BASE, _id: 'p1', name: 'Homepage Banner', type: 'carousel', no_of_styles: 3 },
	{ ...BASE, _id: 'p2', name: 'Product Feed', type: 'feed', no_of_styles: 1 },
	{ ...BASE, _id: 'p3', name: 'Category Grid', type: 'grid', no_of_styles: 5 },
	{ ...BASE, _id: 'p4', name: 'Dynamic Widget', type: 'dynamic', no_of_styles: 2 },
];

const W = 360;

// ── Shared wrapper ────────────────────────────────────────────────────────────

type DemoProps = {
	placement?: Partial<typeof BASE>;
	selected?: boolean;
};

const Demo = ({ placement = {}, selected = false }: DemoProps) => {
	const item = { ...BASE, ...placement };
	const [selectedId, setSelectedId] = useState(selected ? item._id : '');
	return (
		<div style={{ width: W }}>
			<PlacementCard
				placement={item}
				selectedPlacement={selectedId}
				setSelectedPlacement={setSelectedId}
				setDeleteItemModal={() => {}}
				setIsDeleteModalOpen={() => {}}
			/>
		</div>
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
	render: () => <Demo placement={{ is_live: true }} />,
};

export const LiveAndSelected: Story = {
	render: () => <Demo placement={{ is_live: true }} selected />,
};

export const Customized: Story = {
	render: () => <Demo placement={{ is_custom: true, name: 'Custom Placement' }} />,
};

export const CustomizedAndSelected: Story = {
	render: () => <Demo placement={{ is_custom: true, name: 'Custom Placement' }} selected />,
};

export const SingleStyle: Story = {
	render: () => <Demo placement={{ no_of_styles: 1 }} />,
};

export const AllTypes: Story = {
	render: () => (
		<div style={{ width: W, display: 'flex', flexDirection: 'column' }}>
			{PLACEMENTS.map((p) => (
				<PlacementCard
					key={p._id}
					placement={p}
					selectedPlacement=''
					setSelectedPlacement={() => {}}
					setDeleteItemModal={() => {}}
					setIsDeleteModalOpen={() => {}}
				/>
			))}
		</div>
	),
};

export const LongName: Story = {
	render: () => (
		<Demo
			placement={{
				name: 'This is a very long placement name that should be truncated with ellipsis',
			}}
		/>
	),
};

export const Interactive: Story = {
	render: () => {
		const [selectedId, setSelectedId] = useState('p1');
		const [lastDelete, setLastDelete] = useState<string | null>(null);

		return (
			<div style={{ width: W, display: 'flex', flexDirection: 'column' }}>
				{PLACEMENTS.map((p) => (
					<PlacementCard
						key={p._id}
						placement={p}
						selectedPlacement={selectedId}
						setSelectedPlacement={setSelectedId}
						setDeleteItemModal={({ id }) => setLastDelete(id)}
						setIsDeleteModalOpen={() => {}}
					/>
				))}
				{lastDelete && (
					<p style={{ fontSize: 13, margin: 0, color: '#555' }}>
						Delete requested for: <strong>{lastDelete}</strong>
					</p>
				)}
			</div>
		);
	},
};
