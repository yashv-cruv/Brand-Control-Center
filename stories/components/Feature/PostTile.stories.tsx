import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PostTileWrapper } from '@common/partial/PostTile';
import {
	CuratePostOverlay,
	ManagePostOverlay,
	CompactCuratePostTileOverlay,
	SponsoredPostOverlay,
} from '@common/partial/PostTile/Overlays';
import type { TPostDetails } from '@common/partial/PostTile/Overlays/types';
import type { TStatus } from '@common/partial/PostTile/types';

const meta: Meta<typeof PostTileWrapper> = {
	title: 'Components/Feature/PostTile',
	component: PostTileWrapper,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof PostTileWrapper>;

// ── Mock data ─────────────────────────────────────────────────────────────────

const THUMBNAIL = 'https://picsum.photos/seed/posttile/200/400';

const MOCK_COMMUNITY: TPostDetails['community'] = {
	dp: 'https://picsum.photos/seed/comm1/40/40',
	handle: 'techcommunity',
	name: 'Tech Community',
	type: 1,
};

const MOCK_GROUP: TPostDetails['group'] = {
	name: 'AI & Machine Learning',
	actions: [{ action_id: 3, access_type_id: 5 }],
};

const MOCK_METADATA: TPostDetails['metadata'] = {
	description: 'Exploring the future of AI and how it shapes our world',
	avatar: 'https://picsum.photos/seed/avatar1/40/40',
	isAvatar: false,
	title: 'johndoe',
	subtitle: 'Tech Brand',
};

const VIRAL_SCORE: NonNullable<TPostDetails['viralScore']> = {
	final_score: 82,
	flow: 78,
	hook: 85,
	trend: 79,
	value: 90,
};

const BASE_POST: TPostDetails = {
	id: 'post-demo-001',
	shareUrl: 'https://example.com/post/001',
	status: 'pending',
	restored: false,
	scheduled: false,
	duration: 45,
	community: MOCK_COMMUNITY,
	group: MOCK_GROUP,
	metadata: MOCK_METADATA,
	viralScore: null,
};

const CHECKBOX = { checked: false, onChange: () => {} };
const ACTION_BTN = { onClick: () => {} };

// ── Compositions ──────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<PostTileWrapper variant='ManagePost' thumbnail={THUMBNAIL}>
				<ManagePostOverlay
					checkbox={{ ...CHECKBOX, checked, onChange: () => setChecked((v) => !v) }}
					postDetails={BASE_POST}
					paths={{ editPost: '/posts/post-demo-001/edit' }}
					deleteAction={() => {}}
				/>
			</PostTileWrapper>
		);
	},
};

export const CuratePostSocialImport: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<PostTileWrapper variant='CuratePost' thumbnail={THUMBNAIL}>
				<CuratePostOverlay
					importSource='social-import'
					checkbox={{ ...CHECKBOX, checked, onChange: () => setChecked((v) => !v) }}
					actionButton={ACTION_BTN}
					postDetails={BASE_POST}
				/>
			</PostTileWrapper>
		);
	},
};

export const CuratePostUploads: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<PostTileWrapper variant='CuratePost' thumbnail={THUMBNAIL}>
				<CuratePostOverlay
					importSource='uploads'
					checkbox={{ ...CHECKBOX, checked, onChange: () => setChecked((v) => !v) }}
					actionButton={ACTION_BTN}
					postDetails={BASE_POST}
				/>
			</PostTileWrapper>
		);
	},
};

export const CuratePostClipIt: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<PostTileWrapper variant='CuratePost' thumbnail={THUMBNAIL}>
				<CuratePostOverlay
					importSource='clipit'
					checkbox={{ ...CHECKBOX, checked, onChange: () => setChecked((v) => !v) }}
					actionButton={ACTION_BTN}
					postDetails={{ ...BASE_POST, viralScore: VIRAL_SCORE, duration: 45 }}
				/>
			</PostTileWrapper>
		);
	},
};

export const CompactCurateTile: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<PostTileWrapper variant='CompactCuratePost' thumbnail={THUMBNAIL}>
				<CompactCuratePostTileOverlay
					checkbox={{ ...CHECKBOX, checked, onChange: () => setChecked((v) => !v) }}
					actionButton={ACTION_BTN}
					postDetails={{ status: 'pending', restored: false, scheduled: false }}
				/>
			</PostTileWrapper>
		);
	},
};

export const SponsoredTile: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<PostTileWrapper variant='SponsoredPost' thumbnail={THUMBNAIL}>
				<SponsoredPostOverlay
					checkbox={{ ...CHECKBOX, checked, onChange: () => setChecked((v) => !v) }}
					postDetails={{ metadata: MOCK_METADATA }}
				/>
			</PostTileWrapper>
		);
	},
};

// ── Status variants ───────────────────────────────────────────────────────────

const STATUS_CASES: { label: string; status: TStatus; scheduled?: boolean; restored?: boolean }[] =
	[
		{ label: 'Pending', status: 'pending' },
		{ label: 'Approved', status: 'approved' },
		{ label: 'Rejected', status: 'rejected' },
		{ label: 'Scheduled', status: 'pending', scheduled: true },
		{ label: 'Failed', status: 'failed' },
		{ label: 'Restored', status: 'pending', restored: true },
	];

export const AllStatuses: Story = {
	render: () => (
		<div className='d-flex flex-wrap gap-3 align-items-end'>
			{STATUS_CASES.map(({ label, status, scheduled = false, restored = false }) => (
				<div key={label} className='d-flex flex-column align-items-center gap-2'>
					<PostTileWrapper variant='CuratePost' thumbnail={THUMBNAIL}>
						<CuratePostOverlay
							importSource='social-import'
							checkbox={CHECKBOX}
							actionButton={ACTION_BTN}
							postDetails={{ ...BASE_POST, status, scheduled, restored }}
						/>
					</PostTileWrapper>
					<span className='fs-12px text-gray-700'>{label}</span>
				</div>
			))}
		</div>
	),
};

// ── Remaining count overlay ───────────────────────────────────────────────────

export const WithRemainingOverlay: Story = {
	render: () => (
		<div className='d-flex gap-3 align-items-end'>
			<div className='d-flex flex-column align-items-center gap-2'>
				<PostTileWrapper
					variant='CompactCuratePost'
					thumbnail={THUMBNAIL}
					showOverlay
					remainingCount={3}>
					<CompactCuratePostTileOverlay
						checkbox={CHECKBOX}
						actionButton={ACTION_BTN}
						postDetails={{ status: 'pending', restored: false, scheduled: false }}
					/>
				</PostTileWrapper>
				<span className='fs-12px text-gray-700'>+3 remaining</span>
			</div>
			<div className='d-flex flex-column align-items-center gap-2'>
				<PostTileWrapper variant='CompactCuratePost' thumbnail={THUMBNAIL}>
					<CompactCuratePostTileOverlay
						checkbox={CHECKBOX}
						actionButton={ACTION_BTN}
						postDetails={{ status: 'pending', restored: false, scheduled: false }}
					/>
				</PostTileWrapper>
				<span className='fs-12px text-gray-700'>No overlay</span>
			</div>
		</div>
	),
};
