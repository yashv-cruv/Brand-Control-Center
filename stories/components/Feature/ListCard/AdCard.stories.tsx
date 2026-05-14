import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import AdCard from '@common/partial/AdCreative/AdCard';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof AdCard> = {
	title: 'Components/Feature/ListCard/Offsite Ad Card',
	component: AdCard,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof AdCard>;

// ── Sample data ───────────────────────────────────────────────────────────────

const BASE_PROPS = {
	item: { id: 1 },
	id: 1,
	title: 'Summer Campaign Ad',
	posts: 12,
	dimensions: '1920 × 1080',
	isDeactivate: false,
	isSelected: false,
	onDeactivateChange: () => {},
	onClick: () => {},
	onResponse: () => {},
};

// ── Shared wrapper ────────────────────────────────────────────────────────────

type DemoProps = Partial<typeof BASE_PROPS>;

const Demo = (props: DemoProps) => (
	<Frame width={300}>
		<AdCard {...BASE_PROPS} {...props} />
	</Frame>
);

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <Demo />,
};

export const Selected: Story = {
	render: () => <Demo isSelected />,
};

export const Deactivated: Story = {
	render: () => <Demo isDeactivate />,
};

export const DeactivatedAndSelected: Story = {
	render: () => <Demo isDeactivate isSelected />,
};

export const LongTitle: Story = {
	render: () => <Demo title='This is a very long ad creative title that should be truncated' />,
};

export const LongTitleDeactivated: Story = {
	render: () => (
		<Demo
			title='Another very long title that overflows when the deactivated badge is shown'
			isDeactivate
		/>
	),
};

export const AllVariants: Story = {
	render: () => (
		<Stack width={300}>
			<AdCard
				{...BASE_PROPS}
				id={1}
				title='Active Ad'
				isDeactivate={false}
				isSelected={false}
			/>
			<AdCard
				{...BASE_PROPS}
				id={2}
				title='Active — Selected'
				isDeactivate={false}
				isSelected={true}
			/>
			<AdCard
				{...BASE_PROPS}
				id={3}
				title='Deactivated Ad'
				isDeactivate={true}
				isSelected={false}
			/>
			<AdCard
				{...BASE_PROPS}
				id={4}
				title='Deactivated — Selected'
				isDeactivate={true}
				isSelected={true}
			/>
		</Stack>
	),
};

export const Interactive: Story = {
	render: () => {
		const [selectedId, setSelectedId] = useState<number | null>(null);
		const [deactivated, setDeactivated] = useState<Set<number>>(new Set());

		const ads = [
			{ id: 1, title: 'Spring Sale Banner', posts: 8, dimensions: '1200 × 628' },
			{ id: 2, title: 'Product Showcase', posts: 24, dimensions: '1080 × 1080' },
			{ id: 3, title: 'Brand Awareness', posts: 5, dimensions: '1920 × 1080' },
		];

		return (
			<Stack width={300}>
				{ads.map((ad) => (
					<AdCard
						key={ad.id}
						item={ad}
						id={ad.id}
						title={ad.title}
						posts={ad.posts}
						dimensions={ad.dimensions}
						isDeactivate={deactivated.has(ad.id)}
						isSelected={selectedId === ad.id}
						onClick={() => setSelectedId(ad.id)}
						onDeactivateChange={(id, checked) => {
							setDeactivated((prev) => {
								const next = new Set(prev);
								if (checked) next.delete(id);
								else next.add(id);
								return next;
							});
						}}
						onResponse={() => {}}
					/>
				))}
			</Stack>
		);
	},
};
