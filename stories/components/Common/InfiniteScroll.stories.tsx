import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { InfiniteScroll } from '@components/InfiniteScroll';
import { Frame } from '../../_utils';

const meta: Meta<typeof InfiniteScroll> = {
	title: 'Components/Common/InfiniteScroll',
	component: InfiniteScroll,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof InfiniteScroll>;

const INITIAL = Array.from({ length: 8 }, (_, i) => `Item ${i + 1}`);

const Demo = () => {
	const [items, setItems] = useState(INITIAL);
	const [loading, setLoading] = useState(false);
	const [page, setPage] = useState(1);
	const hasNext = page < 3;

	const loadMore = () => {
		setLoading(true);
		setTimeout(() => {
			const next = Array.from({ length: 8 }, (_, i) => `Item ${page * 8 + i + 1}`);
			setItems((prev) => [...prev, ...next]);
			setPage((p) => p + 1);
			setLoading(false);
		}, 800);
	};

	return (
		<Frame width={400}>
			<div
				style={{
					height: 400,
					overflowY: 'auto',
					border: '1px solid #eee',
					borderRadius: 8,
					padding: 12,
				}}>
				<InfiniteScroll
					hasNextPage={hasNext}
					getNextPage={loadMore}
					isLoadingNextPage={loading}>
					<div className='d-flex flex-column gap-2'>
						{items.map((item) => (
							<div key={item} className='p-2 bg-light rounded border'>
								{item}
							</div>
						))}
					</div>
				</InfiniteScroll>
			</div>
			<p className='text-muted small mt-2'>
				{items.length} items loaded — scroll to bottom to load more
			</p>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <Demo />,
};

export const AllLoaded: Story = {
	render: () => (
		<Frame width={400}>
			<InfiniteScroll hasNextPage={false}>
				<div className='d-flex flex-column gap-2'>
					{INITIAL.map((item) => (
						<div key={item} className='p-2 bg-light rounded border'>
							{item}
						</div>
					))}
				</div>
			</InfiniteScroll>
			<p className='text-muted small mt-2'>All items loaded — no more pages</p>
		</Frame>
	),
};
