import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import LinkoutsModify from '@common/partial/ManagePosts/LinkoutsModify';
import { TUrlSuggestion } from '@common/partial/ManagePosts/LinkoutsModify/UrlSuggestions';
import { Frame } from '../../_utils';

const meta: Meta<typeof LinkoutsModify> = {
	title: 'Components/Feature/LinkoutsModify',
	component: LinkoutsModify,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof LinkoutsModify>;

// ── Mock data ─────────────────────────────────────────────────────────────────

type TLink = {
	id: string;
	image: string;
	link: string;
	position: number;
	title: string;
};

type TLinkout = {
	cta_text: string;
	cta_link: string;
	cta_metadata?: any;
	style: number;
	links: TLink[];
};

const makeLink = (position: number, overrides?: Partial<TLink>): TLink => ({
	id: `link-${position}`,
	image: `https://picsum.photos/seed/link${position}/60/60`,
	link: `https://example.com/page-${position}`,
	position,
	title: `Link Title ${position}`,
	...overrides,
});

const emptyLinkout: TLinkout = { cta_text: '', cta_link: '', style: 1, links: [] };

const withLinks = (links: TLink[]): TLinkout[] => [{ ...emptyLinkout, links }];

const mockSuggestions: TUrlSuggestion[] = [
	{
		id: 'sug-1',
		url: 'https://example.com/suggested-page',
		confidence: 0.95,
		title: 'Suggested Page',
		image: 'https://picsum.photos/seed/sug1/60/60',
	},
	{
		id: 'sug-2',
		url: 'https://example.com/another-page',
		confidence: 0.72,
		title: 'Another Page',
		image: 'https://picsum.photos/seed/sug2/60/60',
	},
];

// ── Demo wrapper with live state ──────────────────────────────────────────────

const Demo = ({
	initialLinkouts = [emptyLinkout],
	isDrawer = true,
	permissionId = 'posts',
	videoId,
	loopId,
	brandId,
	suggestions,
	source,
}: {
	initialLinkouts?: TLinkout[];
	isDrawer?: boolean;
	permissionId?: string;
	videoId?: string;
	loopId?: string;
	brandId?: number;
	suggestions?: TUrlSuggestion[];
	source?: 'sponsorship';
}) => {
	const [linkouts, setLinkouts] = useState<TLinkout[]>(initialLinkouts);

	const handleReorder = (links: TLink[]) => {
		setLinkouts((prev) => [{ ...prev[0], links }]);
	};

	const handleAddOrUpdate = (link: TLink) => {
		setLinkouts((prev) => {
			const existing = prev[0]?.links ?? [];
			const idx = existing.findIndex((l) => l.id === link.id);
			const updated =
				idx >= 0
					? existing.map((l) => (l.id === link.id ? link : l))
					: [...existing, { ...link, position: existing.length }];
			return [{ ...(prev[0] ?? emptyLinkout), links: updated }];
		});
	};

	const handleRemove = (position: number) => {
		setLinkouts((prev) => {
			const updated = (prev[0]?.links ?? [])
				.filter((l) => l.position !== position)
				.map((l, i) => ({ ...l, position: i }));
			return [{ ...(prev[0] ?? emptyLinkout), links: updated }];
		});
	};

	return (
		<Frame width={480}>
			<LinkoutsModify
				linkouts={linkouts}
				onLinkoutsReorder={handleReorder}
				onAddOrUpdateLinkout={handleAddOrUpdate}
				onRemoveLinkout={handleRemove}
				isDrawer={isDrawer}
				permissionId={permissionId}
				videoId={videoId}
				loopId={loopId}
				brandId={brandId}
				suggestions={suggestions}
				source={source}
			/>
		</Frame>
	);
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <Demo videoId='video-1' />,
};

export const WithOneLink: Story = {
	render: () => (
		<Demo
			initialLinkouts={withLinks([
				makeLink(0, { title: 'Shop Products', link: 'https://example.com/shop' }),
			])}
			videoId='video-1'
		/>
	),
};

export const WithMultipleLinks: Story = {
	render: () => (
		<Demo
			initialLinkouts={withLinks([
				makeLink(0, { title: 'Shop Now', link: 'https://example.com/shop' }),
				makeLink(1, { title: 'Learn More', link: 'https://example.com/about' }),
				makeLink(2, { title: 'Contact Us', link: 'https://example.com/contact' }),
			])}
			videoId='video-1'
		/>
	),
};

export const MaxLinksReached: Story = {
	render: () => (
		<Demo
			initialLinkouts={withLinks([
				makeLink(0, { title: 'Link One' }),
				makeLink(1, { title: 'Link Two' }),
				makeLink(2, { title: 'Link Three' }),
				makeLink(3, { title: 'Link Four' }),
			])}
			videoId='video-1'
		/>
	),
};

export const ModalMode: Story = {
	render: () => (
		<Demo
			initialLinkouts={withLinks([makeLink(0, { title: 'Product Page' })])}
			isDrawer={false}
			videoId='video-1'
			loopId='loop-1'
		/>
	),
};

export const WithSuggestions: Story = {
	render: () => <Demo videoId='video-1' suggestions={mockSuggestions} />,
};

export const SponsorshipSource: Story = {
	render: () => (
		<Demo source='sponsorship' permissionId='sponsorship' brandId={1} videoId='video-1' />
	),
};

export const SponsorshipWithLinks: Story = {
	render: () => (
		<Demo
			source='sponsorship'
			permissionId='sponsorship'
			brandId={1}
			videoId='video-1'
			initialLinkouts={withLinks([
				makeLink(0, { title: 'Sponsor Page', link: 'https://sponsor.com/offer' }),
				makeLink(1, { title: 'Terms & Conditions', link: 'https://sponsor.com/terms' }),
			])}
		/>
	),
};
