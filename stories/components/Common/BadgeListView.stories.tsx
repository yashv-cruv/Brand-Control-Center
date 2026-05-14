import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import classNames from 'classnames';
import { Stack } from '../../_utils';

// ── Types ─────────────────────────────────────────────────────────────────────

interface LoopItem {
	id: number;
	group: { group_name: string };
}

interface BadgeListViewProps {
	loopList: LoopItem[];
}

// ── Component ─────────────────────────────────────────────────────────────────

const MAX_VISIBLE = 8;

const BadgeListView = ({ loopList }: BadgeListViewProps) => {
	const [showMore, setShowMore] = useState(false);
	const loopsToShow = showMore ? loopList : loopList.slice(0, MAX_VISIBLE);

	return (
		<div
			className={classNames('d-flex flex-wrap gap-2', {
				'mt-3': loopsToShow.length > 0,
			})}>
			{loopsToShow.map((item) => (
				<span
					key={item.id}
					className='rounded-5 text-gray-700 fw-normal bg-light-100 padding-top-4 padding-bottom-4 padding-right-12 padding-left-12 fs-12px'>
					{item.group.group_name}
				</span>
			))}

			{loopList.length > MAX_VISIBLE && (
				<div
					className='d-flex align-items-center gap-1 rounded-5 bg-light-100 padding-top-4 padding-bottom-4 padding-right-8 padding-left-6 cursor-pointer'
					role='button'
					tabIndex={0}
					onClick={() => setShowMore((prev) => !prev)}
					onKeyDown={(event) => {
						if (event.key === 'Enter' || event.key === ' ') {
							setShowMore((prev) => !prev);
						}
					}}>
					<span className='text text-primary'>
						{showMore ? 'View Less' : `${loopList.length - MAX_VISIBLE}+ More`}
					</span>
				</div>
			)}
		</div>
	);
};

// ── Fixtures ──────────────────────────────────────────────────────────────────

const makeLoops = (count: number): LoopItem[] =>
	Array.from({ length: count }, (_, i) => ({
		id: i + 1,
		group: { group_name: `Group ${i + 1}` },
	}));

const fewLoops = makeLoops(4);
const exactEight = makeLoops(8);
const manyLoops = makeLoops(13);
const namedLoops: LoopItem[] = [
	{ id: 1, group: { group_name: 'Summer Campaign' } },
	{ id: 2, group: { group_name: 'VIP Members' } },
	{ id: 3, group: { group_name: 'Newsletter Subscribers' } },
	{ id: 4, group: { group_name: 'Loyalty Rewards' } },
	{ id: 5, group: { group_name: 'Product Launch' } },
	{ id: 6, group: { group_name: 'Beta Testers' } },
];

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof BadgeListView> = {
	title: 'Components/Common/BadgeListView',
	component: BadgeListView,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof BadgeListView>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <BadgeListView loopList={namedLoops} />,
};

export const WithViewMore: Story = {
	render: () => <BadgeListView loopList={manyLoops} />,
};

export const Interactive: Story = {
	render: () => {
		const [count, setCount] = useState(13);
		const loops = makeLoops(count);
		return (
			<div>
				<div
					style={{
						marginBottom: '1rem',
						display: 'flex',
						gap: '0.5rem',
						flexWrap: 'wrap',
					}}>
					{[4, 8, 9, 13, 20].map((n) => (
						<button
							key={n}
							onClick={() => setCount(n)}
							style={{
								padding: '4px 12px',
								borderRadius: 20,
								border: '1px solid #dee2e6',
								background: count === n ? '#6C5DD3' : '#f8f9fa',
								color: count === n ? '#fff' : '#212529',
								cursor: 'pointer',
								fontSize: 13,
							}}>
							{n} groups
						</button>
					))}
				</div>
				<BadgeListView loopList={loops} />
			</div>
		);
	},
};

export const LongGroupNames: Story = {
	render: () => (
		<BadgeListView
			loopList={[
				{ id: 1, group: { group_name: 'International Summer Festival Campaign 2024' } },
				{ id: 2, group: { group_name: 'Premium Gold Tier Loyalty Members' } },
				{ id: 3, group: { group_name: 'Early Access Beta Product Testers' } },
				{ id: 4, group: { group_name: 'Weekly Newsletter Subscribers EMEA' } },
			]}
		/>
	),
};

export const ManyGroupsAllVisible: Story = {
	render: () => (
		<Stack width={800} gap='0.5rem'>
			<p style={{ fontSize: 13, color: '#6c757d', margin: 0 }}>
				20 groups — expanded (showMore = true by default in this story)
			</p>
			<BadgeListView loopList={makeLoops(20)} />
		</Stack>
	),
};
