import React from 'react';
import Spinner from '@components/bootstrap/Spinner';
import EmptyState from '@common/partial/CommonEmptyState';
import NoResultsState from '@common/partial/CommonNoResult';
import { hasPermission } from '@common/function/permissionUtils';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { subMenus } from '../../../../../menu';
import { PresetList } from './index';
import { IPresetFilters, IPresetListItem } from './types';

const hasActiveFilters = (filters: IPresetFilters) =>
	Object.values(filters).some((array) => array.length > 0);

interface PresetListContentProps {
	isFetching: boolean;
	presets: IPresetListItem[];
	searchInputVal: string;
	filters: IPresetFilters;
	hasNextPage: boolean;
	isLoadingMore: boolean;
	onLoadMore: () => void;
	onRefresh: () => void;
}

const PresetListContent: React.FC<PresetListContentProps> = ({
	isFetching,
	presets,
	searchInputVal,
	filters,
	hasNextPage,
	isLoadingMore,
	onLoadMore,
	onRefresh,
}) => {
	const presetCount = presets.length;
	const router = useBrandRouter();

	if (isFetching) {
		return (
			<div className='h-100 d-flex justify-content-center align-items-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	if (presetCount === 0 && (searchInputVal !== '' || hasActiveFilters(filters))) {
		return (
			<NoResultsState
				isShown={presetCount === 0 && (searchInputVal !== '' || hasActiveFilters(filters))}
			/>
		);
	}

	if (presetCount === 0 && searchInputVal === '' && !hasActiveFilters(filters)) {
		return (
			<EmptyState
				iconName='Vibration'
				title='There are no presets!'
				subTitle='All available presets will appear here.'
				action={{
					label: 'New Preset',
					props: {
						color: 'info',
						isLight: true,
						icon: 'Add',
						isDisable: !hasPermission('presets', 'create'),
						onClick: () => router.push(`/${subMenus.presets}/new`),
					},
				}}
			/>
		);
	}

	return (
		<div>
			<PresetList
				presets={presets}
				hasNextPage={hasNextPage}
				isLoadingMore={isLoadingMore}
				onLoadMore={onLoadMore}
				onRefresh={onRefresh}
			/>
		</div>
	);
};

export default PresetListContent;
