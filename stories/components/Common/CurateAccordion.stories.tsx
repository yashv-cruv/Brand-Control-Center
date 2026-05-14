import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import classNames from 'classnames';
import dayjs from 'dayjs';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import Avatar from '@components/Avatar';
import NoResultsState from '@common/partial/CommonNoResult';
import { getSourceIconAndText } from '@common/partial/DataLogs/getSource';
import Personalization from '@assets/img/personalization.png';
import { Stack } from '../../_utils';

// ── Types ─────────────────────────────────────────────────────────────────────

type TaskStatus = 'failed' | 'completed' | 'processing';
type TaskType = 'clip-it' | 'upload' | 'social-import';

interface SourceBrand {
	brand_id: number;
	name: string;
	logo: string;
	subdomain: string;
	nickname?: string;
}

interface TaskLog {
	task_id: string;
	name: string;
	url: string | null;
	task_name: string;
	source: 'local' | 'url' | 'rss' | 'gdrive' | 'dropbox' | 's3' | 'json' | 'xml';
	status: TaskStatus;
	created_at: string;
	total_count: number;
	approved_count: number;
	note: string | null;
	is_viewed: boolean;
	thumbnail: string | null;
	source_brand: SourceBrand;
	social_count: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const getType = (taskName: string): TaskType => {
	if (taskName.includes('uploads')) return 'upload';
	if (taskName.includes('social_import')) return 'social-import';
	return 'clip-it';
};

// ── Sub-components ────────────────────────────────────────────────────────────

const RightHeader = ({
	type,
	label,
	status,
	videosCount,
	socialCount,
	isFailed,
	isViewed,
	isOpen,
	onRetry,
}: {
	type: TaskType;
	label: string;
	status: string;
	videosCount: number;
	socialCount?: number;
	isFailed: boolean;
	isViewed: boolean;
	isOpen: boolean;
	onRetry: () => void;
}) => (
	<div className='d-flex align-items-center flex-shrink-0'>
		{status === 'processing' ? (
			<>
				<span
					className='text-primary fw-medium px-2 small me-2'
					style={{ verticalAlign: 'middle' }}>
					<Icon icon='Circle' size='sm' className='me-2' />
					Processing
				</span>
				{type === 'social-import' && (
					<span className='bg-gray-100 border-radius-8 text-gray-600 fw-medium px-2 small me-2'>
						{socialCount} handles
					</span>
				)}
			</>
		) : (
			!isFailed && (
				<span
					className={classNames(
						'border-radius-8 text-gray-600 fw-medium px-2 small me-2',
						!isViewed && 'bg-gray-100',
					)}>
					{videosCount}{' '}
					{type === 'clip-it'
						? videosCount > 1
							? 'Clips'
							: 'Clip'
						: videosCount > 1
							? 'Videos'
							: 'Video'}
				</span>
			)
		)}

		<span className='bg-gray-100 border-radius-8 text-gray-600 fw-medium px-2 small me-2'>
			{label}
		</span>

		{status !== 'processing' && !isFailed && (
			<Icon
				icon={isOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
				className={classNames('text-gray-600', videosCount === 0 && 'opacity-50')}
				size='2x'
			/>
		)}

		{isFailed && (
			<div className='align-items-center d-flex gap-2'>
				<span
					className='text-flamingo-900 fs-12px fw-medium'
					onClick={(e) => {
						e.stopPropagation();
						onRetry();
					}}>
					<Icon icon='refresh' size='lg' className='me-1' />
					Retry
				</span>
			</div>
		)}
	</div>
);

const SocialImportLeft = ({ section }: { section: TaskLog }) => (
	<div className='d-flex text-start gap-3'>
		<Avatar
			src={section.source_brand.logo || 'https://placehold.co/40'}
			size={40}
			className='z-1'
		/>
		<div className='text-start'>
			<h6 className='fw-semibold'>
				{section.source_brand.name}{' '}
				<span className='small text-gray-600 fw-light'>
					{dayjs(section.created_at).format('MMM DD, YYYY, hh:mm A')}
				</span>
			</h6>
			<p className='text-gray-600 fw-light mb-0'>
				{section.source_brand.nickname ? `@${section.source_brand.nickname}` : ''}
			</p>
		</div>
	</div>
);

const UploadLeft = ({ section }: { section: TaskLog }) => (
	<div className='d-flex text-start align-items-start gap-3'>
		<div className='position-relative flex-shrink-0'>
			<img
				src={section.thumbnail || 'https://placehold.co/52x70'}
				alt='thumbnail'
				style={{ width: '52px', height: '70px', objectFit: 'cover', borderRadius: '4px' }}
			/>
			{section.source && (
				<div className='position-absolute bottom-0 end-0 text-gray-500 m-1'>
					<Icon icon={getSourceIconAndText(section.source).icon} size='2x' />
				</div>
			)}
		</div>
		<div className='text-start'>
			<h6 className='fw-semibold'>
				<span className='small text-gray-600 fw-light'>
					{dayjs(section.created_at).format('MMM DD, YYYY, hh:mm A')}
				</span>
			</h6>
			<p className='text-gray-900 fw-light mb-0' style={{ wordBreak: 'break-all' }}>
				{section.name}
			</p>
		</div>
	</div>
);

const ClipItLeft = ({ section }: { section: TaskLog }) => (
	<div className='d-flex text-start align-items-center gap-3'>
		<img
			src={section.thumbnail || 'https://placehold.co/105x70'}
			alt='thumbnail'
			style={{ width: '105px', height: '70px', objectFit: 'cover', borderRadius: '8px' }}
		/>
		<div className='text-start'>
			<h6 className='fw-semibold'>
				<span className='small text-gray-600 fw-light'>
					{dayjs(section.created_at).format('MMM DD, YYYY, hh:mm A')}
				</span>
			</h6>
			<p className='text-primary fw-light mb-0'>{section.url}</p>
		</div>
	</div>
);

// ── TaskRow ───────────────────────────────────────────────────────────────────

const TaskRow = ({
	section,
	isOpen,
	onToggle,
}: {
	section: TaskLog;
	isOpen: boolean;
	onToggle: () => void;
}) => {
	const type = getType(section.task_name);
	const isFailed = section.status === 'failed';
	const labelMap: Record<TaskType, string> = {
		'social-import': 'Social Import',
		upload: 'Direct Import',
		'clip-it': 'Clip it',
	};

	const leftContent = {
		'social-import': <SocialImportLeft section={section} />,
		upload: <UploadLeft section={section} />,
		'clip-it': <ClipItLeft section={section} />,
	}[type];

	return (
		<div
			className={classNames(
				'border rounded mb-3',
				isFailed ? 'border-danger bg-danger-subtle' : 'border-gray-300',
			)}>
			<Button
				className='w-100 text-start px-0 border-0 bg-transparent'
				onClick={isFailed ? undefined : onToggle}>
				<div className='d-flex justify-content-between align-items-center px-3 py-2'>
					<div className='flex-grow-1 overflow-hidden me-5'>{leftContent}</div>
					<RightHeader
						type={type}
						label={labelMap[type]}
						status={section.status}
						videosCount={section.total_count}
						socialCount={section.social_count}
						isFailed={isFailed}
						isViewed={section.is_viewed}
						isOpen={isOpen}
						onRetry={() => {}}
					/>
				</div>
			</Button>
			{isOpen && section.status !== 'processing' && (
				<div className='p-4 bg-white border-top rounded-bottom-2'>
					<p className='text-gray-600 mb-0 small'>
						{section.total_count} video{section.total_count !== 1 ? 's' : ''} in this
						task
					</p>
				</div>
			)}
		</div>
	);
};

// ── GridViewDemo ──────────────────────────────────────────────────────────────

type GridViewState = 'loading' | 'empty' | 'no-results' | 'data' | 'load-more';

interface GridViewDemoProps {
	state?: GridViewState;
	tasks?: TaskLog[];
}

const GridViewDemo = ({ state = 'data', tasks = [] }: GridViewDemoProps) => {
	const [openSection, setOpenSection] = useState<string | null>(null);

	if (state === 'loading') {
		return (
			<div
				className='d-flex align-items-center justify-content-center'
				style={{ height: '200px' }}>
				<Spinner color='info' />
			</div>
		);
	}

	if (state === 'no-results') {
		return (
			<NoResultsState
				title='No Results Found'
				subTitle='Please try different keywords'
				containerStyles={{ height: '200px' }}
			/>
		);
	}

	if (state === 'empty') {
		return (
			<div className='h-100 d-flex align-items-center justify-content-center p-3 bg-gray-100'>
				<div className='bg-gray-100 rounded-1 text-center'>
					<img
						src={Personalization}
						alt='Personalization'
						className='w-100'
						style={{ maxWidth: '600px', margin: '0 auto' }}
					/>
				</div>
			</div>
		);
	}

	return (
		<>
			{tasks.map((section) => (
				<TaskRow
					key={section.task_id}
					section={section}
					isOpen={openSection === section.task_id}
					onToggle={() =>
						setOpenSection((prev) =>
							prev === section.task_id ? null : section.task_id,
						)
					}
				/>
			))}
			{state === 'load-more' && (
				<div className='text-center py-3'>
					<Spinner color='info' />
				</div>
			)}
		</>
	);
};

// ── Fixtures ──────────────────────────────────────────────────────────────────

const demoSourceBrand: SourceBrand = {
	brand_id: 1,
	name: 'Acme Corp',
	logo: 'https://placehold.co/40',
	subdomain: 'acme',
	nickname: 'acme_official',
};

const tasks: TaskLog[] = [
	{
		task_id: 't1',
		name: 'campaign_batch.csv',
		url: null,
		task_name: 'social_import_batch',
		source: 'url',
		status: 'completed',
		created_at: '2024-03-15T10:30:00Z',
		total_count: 12,
		approved_count: 8,
		note: null,
		is_viewed: true,
		thumbnail: null,
		source_brand: demoSourceBrand,
		social_count: 3,
	},
	{
		task_id: 't2',
		name: 'product_launch_video.mp4',
		url: null,
		task_name: 'uploads_local',
		source: 'local',
		status: 'completed',
		created_at: '2024-03-14T14:20:00Z',
		total_count: 5,
		approved_count: 3,
		note: null,
		is_viewed: false,
		thumbnail: 'https://placehold.co/52x70',
		source_brand: demoSourceBrand,
		social_count: 0,
	},
	{
		task_id: 't3',
		name: 'Clip from YouTube',
		url: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
		task_name: 'clipit_url',
		source: 'url',
		status: 'completed',
		created_at: '2024-03-13T09:00:00Z',
		total_count: 3,
		approved_count: 2,
		note: null,
		is_viewed: true,
		thumbnail: 'https://placehold.co/105x70',
		source_brand: demoSourceBrand,
		social_count: 0,
	},
	{
		task_id: 't4',
		name: 'failed_import.csv',
		url: null,
		task_name: 'uploads_local',
		source: 'local',
		status: 'failed',
		created_at: '2024-03-12T08:00:00Z',
		total_count: 0,
		approved_count: 0,
		note: 'Processing error',
		is_viewed: false,
		thumbnail: null,
		source_brand: demoSourceBrand,
		social_count: 0,
	},
];

const processingTask: TaskLog = {
	task_id: 'tp1',
	name: '',
	url: null,
	task_name: 'social_import_batch',
	source: 'url',
	status: 'processing',
	created_at: new Date().toISOString(),
	total_count: 0,
	approved_count: 0,
	note: null,
	is_viewed: false,
	thumbnail: null,
	source_brand: demoSourceBrand,
	social_count: 4,
};

const makeProcessingUpload = (id: string, source: TaskLog['source'], name: string): TaskLog => ({
	task_id: id,
	name,
	url: null,
	task_name: 'uploads_local',
	source,
	status: 'processing',
	created_at: new Date().toISOString(),
	total_count: 0,
	approved_count: 0,
	note: null,
	is_viewed: false,
	thumbnail: 'https://placehold.co/52x70',
	source_brand: demoSourceBrand,
	social_count: 0,
});

const processingBySource: TaskLog[] = [
	makeProcessingUpload('proc-local', 'local', 'campaign_footage.mp4'),
	makeProcessingUpload('proc-url', 'url', 'https://example.com/video.mp4'),
	makeProcessingUpload('proc-rss', 'rss', 'https://example.com/feed.rss'),
	makeProcessingUpload('proc-gdrive', 'gdrive', 'brand_assets_drive.mp4'),
	makeProcessingUpload('proc-dropbox', 'dropbox', 'product_demo_dropbox.mp4'),
	makeProcessingUpload('proc-s3', 's3', 's3://bucket/videos/launch.mp4'),
	makeProcessingUpload('proc-json', 'json', 'https://example.com/feed.json'),
	makeProcessingUpload('proc-xml', 'xml', 'https://example.com/feed.xml'),
];

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof GridViewDemo> = {
	title: 'Components/Common/CurateAccordion',
	component: GridViewDemo,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof GridViewDemo>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <GridViewDemo tasks={tasks} />,
};

export const Interactive: Story = {
	render: () => <GridViewDemo tasks={tasks} />,
};

export const SocialImportOnly: Story = {
	render: () => (
		<GridViewDemo
			tasks={[
				tasks[0],
				{
					...tasks[0],
					task_id: 's2',
					source_brand: {
						...demoSourceBrand,
						name: 'Beta Brand',
						nickname: 'beta_brand',
					},
					total_count: 7,
					is_viewed: false,
				},
			]}
		/>
	),
};

export const UploadOnly: Story = {
	render: () => (
		<GridViewDemo
			tasks={[
				tasks[1],
				{ ...tasks[1], task_id: 'u2', name: 'brand_story_v2.mp4', total_count: 1 },
			]}
		/>
	),
};

export const ClipItOnly: Story = {
	render: () => (
		<GridViewDemo
			tasks={[
				tasks[2],
				{
					...tasks[2],
					task_id: 'c2',
					url: 'https://tiktok.com/@brand/video/123',
					total_count: 6,
				},
			]}
		/>
	),
};

export const FailedTask: Story = {
	render: () => <GridViewDemo tasks={[tasks[3]]} />,
};

export const ProcessingTask: Story = {
	render: () => <GridViewDemo tasks={[processingTask]} />,
};

export const ProcessingAllSources: Story = {
	render: () => (
		<Stack width={900} gap='0'>
			<GridViewDemo tasks={processingBySource} />
		</Stack>
	),
};

export const MixedTypes: Story = {
	render: () => (
		<Stack width={900} gap='0'>
			<GridViewDemo tasks={[...tasks, processingTask]} />
		</Stack>
	),
};
