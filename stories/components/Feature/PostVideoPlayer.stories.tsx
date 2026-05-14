import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PostVideoPlayer from '@common/partial/Manage/Posts/Details/PostVideoPlayer';
import { TOwner } from '@providers/stores/Manage/posts';

const meta: Meta<typeof PostVideoPlayer> = {
	title: 'Components/Feature/PostVideoPlayer',
	component: PostVideoPlayer,
	tags: ['autodocs'],
	parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof PostVideoPlayer>;

// ── Mock data ─────────────────────────────────────────────────────────────────

const SAMPLE_VIDEO = 'https://www.w3schools.com/html/mov_bbb.mp4';
const SAMPLE_THUMBNAIL = 'https://picsum.photos/seed/vidcover/360/640';

const mockOwner: TOwner = {
	member_id: 'member-1',
	name: 'Alice Johnson',
	nickname: 'alicejohnson',
	is_avatar: false,
	profile_image: 'https://picsum.photos/seed/alice/80/80',
	profile_image_s: 'https://picsum.photos/seed/alice/40/40',
	profile_image_m: 'https://picsum.photos/seed/alice/80/80',
	profile_image_l: 'https://picsum.photos/seed/alice/120/120',
	is_brand_system_user: false,
	brand: { brand_id: 1, brand_slug: 'demo-brand' },
};

const noCtaButton = { isShow: false, ctaText: '', ctaLink: '' };

const withCtaButton = {
	isShow: true,
	ctaText: 'Visit Now',
	ctaLink: 'https://example.com',
};

const mockLinkouts = [
	{
		links: [
			{ link: 'https://example.com/product', text: 'Shop Now' },
			{ link: 'https://example.com/about', text: 'Learn More' },
		],
	},
];

// ── Wrapper ───────────────────────────────────────────────────────────────────

const PlayerWrapper = ({ children }: { children: React.ReactNode }) => (
	<div style={{ width: 280 }}>{children}</div>
);

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => {
		const [cover, setCover] = useState(SAMPLE_THUMBNAIL);
		return (
			<PlayerWrapper>
				<PostVideoPlayer
					mediaURL={SAMPLE_VIDEO}
					thumbnailURL={cover}
					id='post-demo-1'
					linkouts={[]}
					ownerDetails={mockOwner}
					showCtaButtonDetails={noCtaButton}
					updateCover={setCover}
				/>
			</PlayerWrapper>
		);
	},
};

export const WithLinkouts: Story = {
	render: () => {
		const [cover, setCover] = useState(SAMPLE_THUMBNAIL);
		return (
			<PlayerWrapper>
				<PostVideoPlayer
					mediaURL={SAMPLE_VIDEO}
					thumbnailURL={cover}
					id='post-demo-2'
					linkouts={mockLinkouts}
					ownerDetails={mockOwner}
					showCtaButtonDetails={noCtaButton}
					updateCover={setCover}
				/>
			</PlayerWrapper>
		);
	},
};

export const WithCtaButton: Story = {
	render: () => {
		const [cover, setCover] = useState(SAMPLE_THUMBNAIL);
		return (
			<PlayerWrapper>
				<PostVideoPlayer
					mediaURL={SAMPLE_VIDEO}
					thumbnailURL={cover}
					id='post-demo-3'
					linkouts={mockLinkouts}
					ownerDetails={mockOwner}
					showCtaButtonDetails={withCtaButton}
					updateCover={setCover}
				/>
			</PlayerWrapper>
		);
	},
};

export const NoOwner: Story = {
	render: () => {
		const [cover, setCover] = useState(SAMPLE_THUMBNAIL);
		return (
			<PlayerWrapper>
				<PostVideoPlayer
					mediaURL={SAMPLE_VIDEO}
					thumbnailURL={cover}
					id='post-demo-4'
					linkouts={[]}
					ownerDetails={undefined}
					showCtaButtonDetails={noCtaButton}
					updateCover={setCover}
				/>
			</PlayerWrapper>
		);
	},
};

export const ThumbnailOnly: Story = {
	render: () => {
		const [cover, setCover] = useState(SAMPLE_THUMBNAIL);
		return (
			<PlayerWrapper>
				<PostVideoPlayer
					mediaURL=''
					thumbnailURL={cover}
					id='post-demo-5'
					linkouts={[]}
					ownerDetails={mockOwner}
					showCtaButtonDetails={noCtaButton}
					updateCover={setCover}
				/>
			</PlayerWrapper>
		);
	},
};

export const AvatarOwner: Story = {
	render: () => {
		const [cover, setCover] = useState(SAMPLE_THUMBNAIL);
		return (
			<PlayerWrapper>
				<PostVideoPlayer
					mediaURL={SAMPLE_VIDEO}
					thumbnailURL={cover}
					id='post-demo-6'
					linkouts={[]}
					ownerDetails={{ ...mockOwner, is_avatar: true, nickname: 'brandbot' }}
					showCtaButtonDetails={noCtaButton}
					updateCover={setCover}
				/>
			</PlayerWrapper>
		);
	},
};
