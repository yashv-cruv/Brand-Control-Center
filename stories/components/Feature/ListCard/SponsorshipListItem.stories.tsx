import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
	SponsorshipListItem,
	StatusBadge,
	GlobalAnalyticsCard,
	type TStatusType,
} from '@common/partial/Sponsorship/Sidebar/SponsorshipListItem';
import type { TSponsorshipListItem } from '@lib/api/v2/sponsorship';
import { Stack } from '../../../_utils';

const meta: Meta<typeof SponsorshipListItem> = {
	title: 'Components/Feature/ListCard/Sponsorship List Item',
	component: SponsorshipListItem,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof SponsorshipListItem>;

// ── Sample data ───────────────────────────────────────────────────────────────

const BRAND = { brand_seq_id: 1, name: 'Acme Corp', logo: '' };

const BASE: TSponsorshipListItem = {
	_id: 's1',
	title: 'Summer Campaign 2025',
	type: 'sponsored_post',
	status: 'live',
	start_date: '2025-06-01T00:00:00Z',
	end_date: '2025-08-31T00:00:00Z',
	budget: 5000,
	brand_ids: [1],
	brands: [BRAND],
	video_cpm: 12,
	pacing: 'even',
	environments: ['web', 'ios'],
	is_ready_to_activate: true,
};

const STATUSES: TStatusType[] = ['live', 'pending', 'draft', 'scheduled', 'paused', 'expired'];

const TYPES = ['sponsored_post', 'sponsored_takeover', 'session_takeover'] as const;

const W = 320;

// ── Shared wrapper ────────────────────────────────────────────────────────────

type DemoProps = Partial<TSponsorshipListItem> & {
	isSelected?: boolean;
	isMonetizationSection?: boolean;
};

const Demo = ({ isSelected = false, isMonetizationSection = false, ...overrides }: DemoProps) => {
	const item = { ...BASE, ...overrides };
	return (
		<div style={{ width: W }}>
			<SponsorshipListItem
				{...item}
				isSelected={isSelected}
				isMonetizationSection={isMonetizationSection}
				onRefresh={() => {}}
				onSelect={() => {}}
			/>
		</div>
	);
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <Demo />,
};

export const Selected: Story = {
	render: () => <Demo isSelected />,
};

export const Draft: Story = {
	render: () => <Demo status='draft' title='Draft Campaign' is_ready_to_activate={false} />,
};

export const Scheduled: Story = {
	render: () => (
		<Demo
			status='scheduled'
			title='Back-to-School Promo'
			start_date='2025-08-15T00:00:00Z'
			end_date='2025-09-15T00:00:00Z'
		/>
	),
};

export const Paused: Story = {
	render: () => <Demo status='paused' title='Paused Sponsorship' />,
};

export const Expired: Story = {
	render: () => (
		<Demo
			status='expired'
			title='Holiday Campaign'
			start_date='2024-12-01T00:00:00Z'
			end_date='2024-12-31T00:00:00Z'
		/>
	),
};

export const Pending: Story = {
	render: () => <Demo status='pending' title='Pending Approval' />,
};

export const NoBrands: Story = {
	render: () => <Demo brands={[]} title='No Brand Attached' />,
};

export const NoDates: Story = {
	render: () => <Demo start_date='' end_date='' title='No Date Range' />,
};

export const BudgetOnly: Story = {
	render: () => <Demo video_cpm={0} budget={8000} title='Budget-only Sponsorship' />,
};

export const CPMOnly: Story = {
	render: () => <Demo video_cpm={25} budget={0} title='CPM-only Sponsorship' />,
};

export const MonetizationSection: Story = {
	render: () => <Demo isMonetizationSection title='With Min-Height (Monetization Section)' />,
};

export const LongTitle: Story = {
	render: () => (
		<Demo title='This is a very long sponsorship title that tests text overflow and wrapping behaviour' />
	),
};

export const AllTypes: Story = {
	render: () => (
		<div style={{ width: W, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
			{TYPES.map((type, i) => (
				<SponsorshipListItem
					key={type}
					{...BASE}
					_id={`t${i}`}
					type={type}
					title={`Type: ${type}`}
					onRefresh={() => {}}
					onSelect={() => {}}
				/>
			))}
		</div>
	),
};

export const AllStatuses: Story = {
	render: () => (
		<div style={{ width: W, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
			{STATUSES.map((status, i) => (
				<SponsorshipListItem
					key={status}
					{...BASE}
					_id={`st${i}`}
					status={status}
					title={`Status: ${status}`}
					start_date='2025-06-01T00:00:00Z'
					end_date='2025-08-31T00:00:00Z'
					onRefresh={() => {}}
					onSelect={() => {}}
				/>
			))}
		</div>
	),
};

export const Interactive: Story = {
	render: () => {
		const [selectedId, setSelectedId] = useState<string>('s1');

		const items: TSponsorshipListItem[] = [
			{ ...BASE, _id: 's1', title: 'Summer Campaign — Live', status: 'live' },
			{
				...BASE,
				_id: 's2',
				title: 'Back-to-School — Scheduled',
				status: 'scheduled',
				type: 'sponsored_takeover',
			},
			{
				...BASE,
				_id: 's3',
				title: 'Holiday Draft',
				status: 'draft',
				brands: [],
				video_cpm: 0,
				budget: 0,
				is_ready_to_activate: false,
			},
		];

		return (
			<div style={{ width: W, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
				{items.map((item) => (
					<SponsorshipListItem
						key={item._id}
						{...item}
						isSelected={selectedId === item._id}
						onSelect={(id) => setSelectedId(id)}
						onRefresh={() => {}}
					/>
				))}
			</div>
		);
	},
};

// ── StatusBadge sub-component stories ────────────────────────────────────────

export const AllStatusBadges: Story = {
	render: () => (
		<Stack gap='0.5rem'>
			{STATUSES.map((status) => (
				<StatusBadge key={status} statusType={status} />
			))}
		</Stack>
	),
};

// ── GlobalAnalyticsCard ───────────────────────────────────────────────────────

export const GlobalAnalytics: Story = {
	render: () => {
		const [isSelected, setIsSelected] = useState(false);
		return (
			<div style={{ width: W }}>
				<GlobalAnalyticsCard
					isSelected={isSelected}
					onSelect={() => setIsSelected((v) => !v)}
				/>
			</div>
		);
	},
};
