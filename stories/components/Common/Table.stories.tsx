import { useState } from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import type { Meta, StoryObj } from '@storybook/react';
import Button from '@components/bootstrap/Button';
import Checks from '@components/bootstrap/forms/Checks';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { formatNumberCompact } from '@common/function/numberFormatter';
import showNotification from '@components/extras/showNotification';
import { START_DELAY } from '@lib/constants';

// ── Types ─────────────────────────────────────────────────────────────────────

type TOwner = {
	member_id: string;
	name: string;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	profile_image_m: string;
	profile_image_l: string;
	is_brand_system_user: boolean;
	brand: { brand_id: number; brand_slug: string };
};

type TCommunity = {
	community_id: string;
	name: string;
	color_code: string;
	text_color_code: string;
	dp: string;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	handle: string;
	type: number;
	slug: string;
};

type TLoop = {
	chat_id: string;
	name: string;
	description: string;
	access_setting: any[];
	actions: any[];
	slug: string;
};

type TPost = {
	post_id: string;
	slug: string;
	description_text: string;
	description_data: string;
	media_url: string;
	media_url_m3u8: string;
	thumbnail_url: string;
	thumbnail_url_s: string;
	thumbnail_url_l: string;
	share_url: string;
	no_of_views: number;
	no_of_sparks: number;
	no_of_comments: number;
	no_of_shares: number;
	no_of_linkouts: number;
	no_of_reposts: number;
	category: string;
	category_id: string;
	topic: string;
	topic_id: string;
	monetization: 'sponsored' | 'house_ad' | 'organic';
	created_at: string;
	brand_id: number;
	owner: TOwner;
	community: TCommunity;
	loop: TLoop;
	group: { group_id: string; group_name: string; access_setting: any[] };
	meta_data: {
		size: string;
		duration: string;
		media_type: string;
		resolution: string;
		record_type: string;
		aspect_ratio: string;
		video_source: string;
		contains_external_videos: string;
		brand: { brand_id: number; brand_slug: string };
	};
	brand: {
		brand_seq_id: number;
		logo: string;
		master_user_uuid: string;
		name: string;
		nickname: string;
		_id: string;
		subdomain: string;
	};
	linkouts: any[];
};

// ── Mock data ─────────────────────────────────────────────────────────────────

const makePost = ({ post_id, ...rest }: Partial<TPost> & { post_id: string }): TPost => ({
	post_id,
	slug: `slug-${post_id}`,
	description_text: 'A short engaging video about nature and wildlife exploration.',
	description_data: '{}',
	media_url: '',
	media_url_m3u8: '',
	thumbnail_url: '',
	thumbnail_url_s: 'https://picsum.photos/seed/post1/80/48',
	thumbnail_url_l: '',
	share_url: `https://example.com/share/${post_id}`,
	no_of_views: 1240,
	no_of_sparks: 58,
	no_of_comments: 34,
	no_of_shares: 17,
	no_of_linkouts: 4,
	no_of_reposts: 9,
	category: 'Entertainment',
	category_id: 'cat-1',
	topic: 'Nature',
	topic_id: 'topic-1',
	monetization: 'organic',
	created_at: '2024-03-12T08:20:00Z',
	brand_id: 1,
	owner: {
		member_id: 'member-1',
		name: 'Alice Johnson',
		nickname: 'alicejohnson',
		is_avatar: false,
		profile_image_s: 'https://picsum.photos/seed/alice/40/40',
		profile_image: '',
		profile_image_m: '',
		profile_image_l: '',
		is_brand_system_user: false,
		brand: { brand_id: 1, brand_slug: 'demo-brand' },
	},
	community: {
		community_id: 'comm-1',
		name: 'Nature Lovers',
		color_code: '#4CAF50',
		text_color_code: '#ffffff',
		dp: '',
		dp_s: 'https://picsum.photos/seed/comm1/32/32',
		dp_m: '',
		dp_l: '',
		handle: 'nature-lovers',
		type: 1,
		slug: 'nature-lovers',
	},
	loop: {
		chat_id: 'loop-1',
		name: 'Wildlife Adventures',
		description: 'Explore the wild',
		access_setting: [],
		actions: [],
		slug: 'wildlife-adventures',
	},
	group: { group_id: 'group-1', group_name: 'Nature Group', access_setting: [] },
	meta_data: {
		size: '5000000',
		duration: '45',
		media_type: 'video/mp4',
		resolution: '1920x1080',
		record_type: 'upload',
		aspect_ratio: '16:9',
		video_source: 'upload',
		contains_external_videos: 'false',
		brand: { brand_id: 1, brand_slug: 'demo-brand' },
	},
	brand: {
		brand_seq_id: 1,
		logo: 'https://picsum.photos/seed/brand1/40/40',
		master_user_uuid: 'uuid-1',
		name: 'Demo Brand',
		nickname: 'demobrand',
		_id: 'brand-id-1',
		subdomain: 'demo',
	},
	linkouts: [],
	...rest,
});

const POSTS: TPost[] = [
	makePost({ post_id: 'post-1', monetization: 'organic' }),
	makePost({
		post_id: 'post-2',
		monetization: 'sponsored',
		description_text: 'Sponsored outdoor gear review — top picks for 2024.',
		thumbnail_url_s: 'https://picsum.photos/seed/post2/80/48',
		no_of_views: 8920,
		no_of_sparks: 210,
		no_of_comments: 88,
		no_of_shares: 45,
		no_of_reposts: 22,
		owner: {
			member_id: 'member-2',
			name: 'Bob Smith',
			nickname: 'bobsmith',
			is_avatar: true,
			profile_image_s: 'https://picsum.photos/seed/bob/40/40',
			profile_image: '',
			profile_image_m: '',
			profile_image_l: '',
			is_brand_system_user: false,
			brand: { brand_id: 1, brand_slug: 'demo-brand' },
		},
		community: {
			community_id: 'comm-2',
			name: 'Outdoor Enthusiasts',
			color_code: '#FF5722',
			text_color_code: '#ffffff',
			dp: '',
			dp_s: 'https://picsum.photos/seed/comm2/32/32',
			dp_m: '',
			dp_l: '',
			handle: 'outdoor-enthusiasts',
			type: 1,
			slug: 'outdoor-enthusiasts',
		},
		loop: {
			chat_id: 'loop-2',
			name: 'Gear Reviews',
			description: 'Latest outdoor gear',
			access_setting: [],
			actions: [],
			slug: 'gear-reviews',
		},
	}),
	makePost({
		post_id: 'post-3',
		monetization: 'house_ad',
		description_text: 'Join our premium membership for exclusive content.',
		thumbnail_url_s: 'https://picsum.photos/seed/post3/80/48',
		no_of_views: 3100,
		no_of_sparks: 102,
		no_of_comments: 19,
		no_of_shares: 8,
		no_of_reposts: 5,
		community: {
			community_id: 'comm-3',
			name: 'Premium Members',
			color_code: '#9C27B0',
			text_color_code: '#ffffff',
			dp: '',
			dp_s: 'https://picsum.photos/seed/comm3/32/32',
			dp_m: '',
			dp_l: '',
			handle: 'premium-members',
			type: 2,
			slug: 'premium-members',
		},
	}),
];

// ── Column config ─────────────────────────────────────────────────────────────

type TColumn = {
	key: string;
	label?: string;
	icon?: string;
	isSort?: boolean;
	isAction?: boolean;
	style: React.CSSProperties;
};

const COLUMNS: TColumn[] = [
	{ key: 'select', style: { width: '3%' } },
	{ key: 'post', label: 'Posts', isSort: true, style: { width: '25%' } },
	{ key: 'loop', label: 'Groups', isSort: true, style: { width: '17%' } },
	{ key: 'community', label: 'Communities', isSort: true, style: { width: '16%' } },
	{ key: 'posted_by', label: 'Posted By', isSort: true, style: { width: '11%' } },
	{ key: 'brands', label: 'Brand Destination', isSort: true, style: { width: '11%' } },
	{ key: 'monetization', label: 'Monetization', style: { width: '8%' } },
	{ key: 'no_of_views', icon: 'PlayArrow1', style: { width: '3%' } },
	{ key: 'no_of_comments', icon: 'Comment1', style: { width: '3%' } },
	{ key: 'no_of_sparks', icon: 'Lightbulb1', style: { width: '3%' } },
	{ key: 'no_of_shares', icon: 'Share1', style: { width: '3%' } },
	{ key: 'no_of_reposts', icon: 'Repost', style: { width: '3%' } },
	{ key: 'action', label: '', isAction: true, style: { width: '5%' } },
];

// ── Small helpers ─────────────────────────────────────────────────────────────

const roundDuration = (val: any) => {
	const n = parseFloat(val);
	return !n ? '0' : Math.round(n).toString();
};

const monetizationConfig: Record<string, { label: string; icon: string; className: string }> = {
	house_ad: { label: 'House Ad', icon: 'MonetizationOn', className: 'text-success' },
	sponsored: { label: 'Sponsored', icon: 'MonetizationOn', className: 'text-success' },
	organic: { label: 'Organic', icon: 'CustomMonetizationOff', className: 'text-danger' },
};

const MonetizationCell = ({ monetization }: { monetization: string }) => {
	const cfg = monetizationConfig[monetization];
	if (!cfg) return null;
	return (
		<div className='d-flex align-items-center gap-1'>
			<Icon icon={cfg.icon} size='lg' className={cfg.className} />
			<span className='text-gray-900'>{cfg.label}</span>
		</div>
	);
};

const StatCell = ({ fetched, value }: { fetched: boolean; value: number }) => {
	if (!fetched) return <Skeleton type='text' />;
	if (value != null) return <span className='text-gray-900'>{formatNumberCompact(value)}</span>;
	return <>-</>;
};

// ── Core table component ──────────────────────────────────────────────────────

type TSortDir = 'asc' | 'desc' | null;

type TableProps = {
	data: TPost[];
	sortBy?: string | null;
	sortDir?: TSortDir;
	onSort?: (key: string) => void;
	selectedIds?: string[];
	onSelectAll?: () => void;
	onSelectRow?: (id: string) => void;
	statsFetched?: boolean;
};

const TableView = ({
	data,
	sortBy = null,
	sortDir = null,
	onSort,
	selectedIds = [],
	onSelectAll,
	onSelectRow,
	statsFetched = true,
}: TableProps) => {
	const clipboard = useClipboard();

	const domain = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN ?? '.example.com';

	const visibleIds = data.map((p) => p.post_id);
	const selectedVisible = selectedIds.filter((id) => visibleIds.includes(id));
	const isAllSelected = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
	const isIndeterminate = selectedVisible.length > 0 && !isAllSelected;

	return (
		<div className='border border-radius-12'>
			<table className='table table-custom'>
				<thead>
					<tr>
						{/* select */}
						<th
							style={COLUMNS[0].style}
							className='bg-gray-200 py-3 px-3 text-gray-800 cursor-default'
							scope='col'>
							<Checks
								className='cursor-pointer w-16px h-16px border border-gray-400'
								ref={(el: HTMLInputElement | null) => {
									if (el) el.indeterminate = isIndeterminate;
								}}
								checked={isAllSelected}
								onChange={() => onSelectAll?.()}
								onClick={(e: React.MouseEvent) => e.stopPropagation()}
							/>
						</th>

						{/* sortable / label columns */}
						{COLUMNS.slice(1).map((col) => (
							<th
								key={col.key}
								onClick={() => col.isSort && onSort?.(col.key)}
								style={{ ...col.style, minWidth: '8px' }}
								aria-label={col.isAction ? 'action-col' : `${col.key}-col`}
								className={classNames(
									'bg-gray-200 py-3 px-3 text-gray-800',
									col.isSort ? 'cursor-pointer' : 'cursor-default',
								)}
								scope='col'>
								{col.icon ? (
									<Icon icon={col.icon} size='2x' className='h-20px w-20px' />
								) : (
									(col.label ?? null)
								)}
								{col.isSort && (
									<SvgCustomSort
										sortDir={sortBy === col.key ? sortDir : undefined}
									/>
								)}
							</th>
						))}
					</tr>
				</thead>

				<tbody>
					{data.map((post) => (
						<tr key={post.post_id}>
							{/* checkbox */}
							<td
								onClick={(e) => e.stopPropagation()}
								className='padding-left-13 padding-right-13'>
								<Checks
									className='cursor-pointer w-16px h-16px border border-gray-400'
									checked={selectedIds.includes(post.post_id)}
									onChange={() => onSelectRow?.(post.post_id)}
								/>
							</td>

							{/* post thumbnail + description */}
							<td className='py-0'>
								<div className='d-flex align-items-center gap-2'>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={
											post.thumbnail_url_s
												? getWebpUrlForImage(post.thumbnail_url_s)
												: defaultImg('communityBanner')
										}
										alt='pt'
										className='w-32px h-48px border-radius-8 flex-shrink-0'
										onError={(e) => onImageError(e, 'communityBanner')}
									/>
									<div className='d-flex flex-column flex-grow-1'>
										<Tooltips
											title={post.description_text || ''}
											placement='top'
											className={classNames('mb-3', {
												'd-none':
													post.description_text?.length < 20 ||
													!post.description_text,
											})}
											startDelay={START_DELAY}>
											<a
												rel='noreferrer'
												target='_blank'
												className='hover-blue-text fw-normal text-gray-900 text-decoration-none wb-break-all text-overflow-clamp-1'
												href={post.share_url}
												onClick={(e) => e.stopPropagation()}>
												{post.description_text || '--'}
											</a>
										</Tooltips>
										<small className='text-gray-600'>
											{roundDuration(post.meta_data?.duration ?? 0)}s
										</small>
									</div>
								</div>
							</td>

							{/* group */}
							<td aria-label={post.loop.name}>
								<TableCellWithAvatar
									title={post.loop.name}
									subTitle={post.loop.description || '--'}
									redirectTo={`https://${post.brand.subdomain}${domain}/group/${post.loop.slug}`}
									toolTipText='Open group in new tab'
									hasTextTruncate
								/>
							</td>

							{/* community */}
							<td aria-label={post.community.name}>
								<TableCellWithAvatar
									avatarImage={{
										url: getWebpUrlForImage(post.community.dp_s),
										fallback: 'community',
									}}
									title={post.community.name}
									subTitlePrefix='@'
									subTitle={post.community.handle}
									toolTipText='Open community in new tab'
									redirectTo={`https://${post.brand.subdomain}${domain}/community/${post.community.slug}`}
									hasTextTruncate
								/>
							</td>

							{/* posted by */}
							<td aria-label={post.owner.nickname}>
								<TableCellWithAvatar
									avatarImage={{
										url: validateAvatar(
											post.owner.is_avatar,
											post.owner.profile_image_s,
										),
										fallback: 'user',
									}}
									titlePrefix='@'
									title={post.owner.nickname}
									subTitle={formatDate(post.created_at, 'DD MMM, YYYY')}
									toolTipText='Open user profile in new tab'
									redirectTo={`https://${post.brand.subdomain}${domain}/profile/${post.owner.nickname}`}
									hasTextTruncate
								/>
							</td>

							{/* brand destination */}
							<td aria-label={post.brand.name}>
								<TableCellWithAvatar
									avatarImage={{
										url: validateAvatar(
											typeof post.brand?.logo !== 'string',
											post.brand?.logo,
										),
										fallback: 'user',
									}}
									title={post.brand?.name}
									subTitle={post.brand?.nickname}
									subTitlePrefix='@'
									redirectTo={`https://${post.brand?.subdomain}${domain}/profile/${post.brand?.nickname}`}
									toolTipText='Open brand profile in new tab'
									hasTextTruncate
								/>
							</td>

							{/* monetization */}
							<td>
								{post.monetization && (
									<MonetizationCell monetization={post.monetization} />
								)}
							</td>

							{/* stats */}
							<td>
								<StatCell fetched={statsFetched} value={post.no_of_views} />
							</td>
							<td>
								<StatCell fetched={statsFetched} value={post.no_of_comments} />
							</td>
							<td>
								<StatCell fetched={statsFetched} value={post.no_of_sparks} />
							</td>
							<td>
								<StatCell fetched={statsFetched} value={post.no_of_shares} />
							</td>
							<td>{formatNumberCompact(post.no_of_reposts)}</td>

							{/* action */}
							<td
								aria-label='action-col'
								className='text-end'
								onClick={(e) => e.stopPropagation()}>
								<Dropdown direction='start'>
									<DropdownToggle hasIcon={false}>
										<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
									</DropdownToggle>
									<DropdownMenu>
										<DropdownItem>
											<Button isLight rounded={1} icon='Edit'>
												Edit Post
											</Button>
										</DropdownItem>
										<DropdownItem>
											<Button
												isLight
												rounded={1}
												icon='Share'
												onClick={() => {
													clipboard.copy(post.share_url);
													showNotification('Link copied!', '');
												}}>
												Share
											</Button>
										</DropdownItem>
										<DropdownItem isDivider />
										<DropdownItem>
											<Button isLight rounded={1} icon='Delete'>
												Delete Post
											</Button>
										</DropdownItem>
									</DropdownMenu>
								</Dropdown>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

// ── Storybook meta ────────────────────────────────────────────────────────────

const meta: Meta<typeof TableView> = {
	title: 'Components/Common/Table',
	component: TableView,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof TableView>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => {
		const [selectedIds, setSelectedIds] = useState<string[]>([]);
		const [sortBy, setSortBy] = useState<string | null>(null);
		const [sortDir, setSortDir] = useState<TSortDir>(null);

		const handleSort = (key: string) => {
			if (sortBy === key) {
				if (sortDir === 'asc') setSortDir('desc');
				else {
					setSortBy(null);
					setSortDir(null);
				}
			} else {
				setSortBy(key);
				setSortDir('asc');
			}
		};

		const visibleIds = POSTS.map((p) => p.post_id);
		const handleSelectAll = () =>
			setSelectedIds(selectedIds.length === visibleIds.length ? [] : visibleIds);

		return (
			<TableView
				data={POSTS}
				sortBy={sortBy}
				sortDir={sortDir}
				onSort={handleSort}
				selectedIds={selectedIds}
				onSelectAll={handleSelectAll}
				onSelectRow={(id) =>
					setSelectedIds((prev) =>
						prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
					)
				}
			/>
		);
	},
};

export const EmptyTable: Story = {
	render: () => <TableView data={[]} />,
};

export const AllMonetizationTypes: Story = {
	render: () => (
		<TableView
			data={[
				makePost({ post_id: 'mon-1', monetization: 'organic' }),
				makePost({ post_id: 'mon-2', monetization: 'sponsored' }),
				makePost({ post_id: 'mon-3', monetization: 'house_ad' }),
			]}
		/>
	),
};

export const LoadingStats: Story = {
	render: () => <TableView data={POSTS} statsFetched={false} />,
};

export const WithPreSelectedRows: Story = {
	render: () => {
		const [selectedIds, setSelectedIds] = useState(['post-1', 'post-3']);
		const visibleIds = POSTS.map((p) => p.post_id);
		return (
			<TableView
				data={POSTS}
				selectedIds={selectedIds}
				onSelectAll={() =>
					setSelectedIds(selectedIds.length === visibleIds.length ? [] : visibleIds)
				}
				onSelectRow={(id) =>
					setSelectedIds((prev) =>
						prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
					)
				}
			/>
		);
	},
};

export const AllRowsSelected: Story = {
	render: () => {
		const allIds = POSTS.map((p) => p.post_id);
		const [selectedIds, setSelectedIds] = useState(allIds);
		return (
			<TableView
				data={POSTS}
				selectedIds={selectedIds}
				onSelectAll={() =>
					setSelectedIds(selectedIds.length === allIds.length ? [] : allIds)
				}
				onSelectRow={(id) =>
					setSelectedIds((prev) =>
						prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
					)
				}
			/>
		);
	},
};

export const SortedAscending: Story = {
	render: () => <TableView data={POSTS} sortBy='post' sortDir='asc' />,
};

export const SortedDescending: Story = {
	render: () => <TableView data={POSTS} sortBy='loop' sortDir='desc' />,
};

export const LongDescriptionText: Story = {
	render: () => (
		<TableView
			data={[
				makePost({
					post_id: 'long-1',
					description_text:
						'This is an extremely long video description that goes well beyond the usual character limit and should be truncated with an ellipsis in the table cell, showing only the first line of text.',
				}),
				makePost({ post_id: 'long-2', description_text: '--' }),
				makePost({ post_id: 'long-3', description_text: '' }),
			]}
		/>
	),
};
