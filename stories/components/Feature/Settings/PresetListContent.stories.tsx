import { useState, useEffect } from 'react';
import { fn } from '@storybook/test';
import type { Meta, StoryObj } from '@storybook/react';
import PresetListContent from '@common/partial/Settings/AdConfiguration/Presets/PresetListContent';
import { getMonetizationPresetsAPI } from '@lib/api/v2/presets';
import {
	IPresetListItem,
	IPresetFilters,
} from '@common/partial/Settings/AdConfiguration/Presets/types';
import { Frame } from '../../../_utils';

const meta: Meta<typeof PresetListContent> = {
	title: 'Components/Feature/Settings/PresetListContent',
	component: PresetListContent,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof PresetListContent>;

const noFilters = { platform: [], placements: [], embeds: [], adsType: [] };

const samplePresets = [
	{
		id: 'p1',
		name: 'Global Default',
		description: 'Standard ad preset for all platforms',
		isDefault: true,
		platforms: ['web', 'mobileweb', 'ios', 'android'],
		createdAt: '2024-01-15T10:00:00.000Z',
		updatedAt: '2024-03-20T14:30:00.000Z',
	},
	{
		id: 'p2',
		name: 'Mobile Only',
		description: 'Optimised for mobile environments',
		isDefault: false,
		platforms: ['ios', 'android'],
		createdAt: '2024-02-10T08:00:00.000Z',
		updatedAt: '2024-03-18T11:00:00.000Z',
	},
	{
		id: 'p3',
		name: 'Web Preset',
		description: '',
		isDefault: false,
		platforms: ['web', 'mobileweb'],
		createdAt: '2024-03-01T09:00:00.000Z',
		updatedAt: '2024-03-21T16:00:00.000Z',
	},
];

// Empty state — no presets, no search/filters
export const Default: Story = {
	render: () => (
		<Frame width={900}>
			<div style={{ height: 400 }}>
				<PresetListContent
					isFetching={false}
					presets={[]}
					searchInputVal=''
					filters={noFilters}
					hasNextPage={false}
					isLoadingMore={false}
					onLoadMore={fn()}
					onRefresh={fn()}
				/>
			</div>
		</Frame>
	),
};

export const Loading: Story = {
	render: () => (
		<Frame width={900}>
			<div style={{ height: 400 }}>
				<PresetListContent
					isFetching
					presets={[]}
					searchInputVal=''
					filters={noFilters}
					hasNextPage={false}
					isLoadingMore={false}
					onLoadMore={fn()}
					onRefresh={fn()}
				/>
			</div>
		</Frame>
	),
};

export const WithPresets: Story = {
	render: () => (
		<Frame width={900}>
			<PresetListContent
				isFetching={false}
				presets={samplePresets}
				searchInputVal=''
				filters={noFilters}
				hasNextPage={false}
				isLoadingMore={false}
				onLoadMore={fn()}
				onRefresh={fn()}
			/>
		</Frame>
	),
};

export const NoSearchResults: Story = {
	render: () => (
		<Frame width={900}>
			<div style={{ height: 400 }}>
				<PresetListContent
					isFetching={false}
					presets={[]}
					searchInputVal='some query that matches nothing'
					filters={noFilters}
					hasNextPage={false}
					isLoadingMore={false}
					onLoadMore={fn()}
					onRefresh={fn()}
				/>
			</div>
		</Frame>
	),
};

export const NoFilterResults: Story = {
	render: () => (
		<Frame width={900}>
			<div style={{ height: 400 }}>
				<PresetListContent
					isFetching={false}
					presets={[]}
					searchInputVal=''
					filters={{ platform: ['ios'], placements: [], embeds: [], adsType: [] }}
					hasNextPage={false}
					isLoadingMore={false}
					onLoadMore={fn()}
					onRefresh={fn()}
				/>
			</div>
		</Frame>
	),
};

const LiveDemo = () => {
	const noFilters: IPresetFilters = { platform: [], placements: [], embeds: [], adsType: [] };
	const [presets, setPresets] = useState<IPresetListItem[]>([]);
	const [isFetching, setIsFetching] = useState(true);
	const [hasNextPage, setHasNextPage] = useState(false);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const [page, setPage] = useState(1);
	const PAGE_SIZE = 10;

	const fetchPage = (pageNum: number, append = false) => {
		if (pageNum === 1) setIsFetching(true);
		else setIsLoadingMore(true);

		getMonetizationPresetsAPI({
			page: pageNum,
			limit: PAGE_SIZE,
			search: '',
			filters: noFilters,
		})
			.then(({ data }) => {
				const fetched = data.presets ?? [];
				setPresets((prev) => (append ? [...prev, ...fetched] : fetched));
				setHasNextPage(pageNum < data.totalPages);
				setPage(pageNum);
			})
			.catch((err) => console.error('Live preset fetch failed:', err))
			.finally(() => {
				setIsFetching(false);
				setIsLoadingMore(false);
			});
	};

	useEffect(() => {
		fetchPage(1);
	}, []);

	return (
		<Frame width={900}>
			<PresetListContent
				isFetching={isFetching}
				presets={presets}
				searchInputVal=''
				filters={noFilters}
				hasNextPage={hasNextPage}
				isLoadingMore={isLoadingMore}
				onLoadMore={() => fetchPage(page + 1, true)}
				onRefresh={() => fetchPage(1)}
			/>
		</Frame>
	);
};

export const LiveFromAPI: Story = {
	name: '🌐 Live from API',
	render: () => <LiveDemo />,
};

export const LoadingMore: Story = {
	render: () => (
		<Frame width={900}>
			<PresetListContent
				isFetching={false}
				presets={samplePresets}
				searchInputVal=''
				filters={noFilters}
				hasNextPage
				isLoadingMore
				onLoadMore={fn()}
				onRefresh={fn()}
			/>
		</Frame>
	),
};
