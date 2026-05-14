import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import classNames from 'classnames';
import Card from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { Stack } from '../../_utils';

// ── Types ─────────────────────────────────────────────────────────────────────

type StatusKey = 'pending' | 'processing' | 'scheduled' | 'approved' | 'rejected';
type StatusColor = 'info' | 'warning' | 'success' | 'danger';

interface StatItem {
	count: number;
}

interface ActivityMatrixProps {
	stats: StatItem[];
	activeStatus?: StatusKey;
	loading?: boolean;
	onStatusClick?: (key: StatusKey) => void;
}

// ── Static config (mirrors the component) ────────────────────────────────────

const STATUS_ITEMS: { key: StatusKey; title: string; color: StatusColor }[] = [
	{ key: 'pending', title: 'Awaiting to post', color: 'warning' },
	{ key: 'processing', title: 'Processing', color: 'info' },
	{ key: 'scheduled', title: 'Scheduled to post', color: 'info' },
	{ key: 'approved', title: 'Approved', color: 'success' },
	{ key: 'rejected', title: 'Rejected', color: 'danger' },
];

// ── Component ─────────────────────────────────────────────────────────────────

const ActivityMatrix = ({
	stats,
	activeStatus = 'pending',
	loading = false,
	onStatusClick,
}: ActivityMatrixProps) => {
	if (!stats || stats.length === 0) return null;

	return (
		<Card
			className='p-4 mb-3 rounded-1'
			style={{ boxShadow: '0px 4px 20px 0px rgba(63, 63, 63, 0.10)' }}>
			<div className='row'>
				{STATUS_ITEMS.map((item, index) => {
					const isActive = activeStatus === item.key;
					return (
						<div
							key={item.key}
							className={classNames(
								'col',
								index !== STATUS_ITEMS.length - 1 && 'border-end border-2',
							)}>
							<Button
								type='button'
								color={isActive ? 'info' : undefined}
								isLight
								isLink
								className='text-sm-start w-100 p-3'
								isDisable={loading}
								onClick={() => onStatusClick?.(item.key)}>
								<h4 className='fw-semibold'>{stats[index]?.count ?? 0}</h4>
								<Icon
									icon='Circle'
									size='sm'
									color={item.color}
									style={{ width: '8px', height: '8px' }}
								/>{' '}
								<span className='fw-medium'>{item.title}</span>
							</Button>
						</div>
					);
				})}
			</div>
		</Card>
	);
};

// ── Fixtures ──────────────────────────────────────────────────────────────────

const zeroStats = STATUS_ITEMS.map(() => ({ count: 0 }));

const realisticStats = [{ count: 24 }, { count: 3 }, { count: 8 }, { count: 142 }, { count: 17 }];

const highVolumeStats = [
	{ count: 1204 },
	{ count: 37 },
	{ count: 98 },
	{ count: 8731 },
	{ count: 312 },
];

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof ActivityMatrix> = {
	title: 'Components/Common/ActivityMatrix',
	component: ActivityMatrix,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof ActivityMatrix>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <ActivityMatrix stats={realisticStats} activeStatus='pending' />,
};

export const Interactive: Story = {
	render: () => {
		const [active, setActive] = useState<StatusKey>('pending');
		return (
			<>
				<ActivityMatrix
					stats={realisticStats}
					activeStatus={active}
					onStatusClick={setActive}
				/>
				<p style={{ fontSize: 13, color: '#6c757d', marginTop: '-0.5rem' }}>
					Active: <strong>{active}</strong>
				</p>
			</>
		);
	},
};

export const AllZeroCounts: Story = {
	render: () => <ActivityMatrix stats={zeroStats} activeStatus='pending' />,
};

export const HighVolume: Story = {
	render: () => <ActivityMatrix stats={highVolumeStats} activeStatus='approved' />,
};

export const LoadingState: Story = {
	render: () => <ActivityMatrix stats={realisticStats} activeStatus='pending' loading />,
};

export const AllActiveStates: Story = {
	render: () => (
		<Stack width={900} gap='0.5rem'>
			{STATUS_ITEMS.map((item) => (
				<div key={item.key}>
					<p style={{ fontSize: 12, color: '#6c757d', margin: '0 0 4px 0' }}>
						active: <strong>{item.key}</strong>
					</p>
					<ActivityMatrix stats={realisticStats} activeStatus={item.key} />
				</div>
			))}
		</Stack>
	),
};
