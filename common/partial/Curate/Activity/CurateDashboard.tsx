import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { CardBody, CardHeader } from '@components/bootstrap/Card';
import { updateQueryParams } from '@common/function/handleQueryParam';
import FiltersSection from '../ImportVideos/FiltersSection';
import GridView from '../ImportVideos/GridView';
import ListView from '../ImportVideos/ListView';
import { DEFAULT_FILTER_CONFIG, TFilterConfig, useCurateActivity } from '../Context/Activity';
import { CurateActivityTimelineProvider, CuratePostProvider } from '../Context';

type TView = 'list' | 'grid';

interface CurateDashboardProps {
	defaultView?: string;
	sourcePage: 'activity' | 'import-video';
	refetchDashboardData?: () => Promise<void>;
	kind?: string;
}

const CurateDashboard = ({
	defaultView,
	sourcePage,
	refetchDashboardData,
	kind,
}: CurateDashboardProps) => {
	const {
		setCommunityDetails,
		setFilterConfig,
		setFetchingCommunityDetails,
		setSelectedVideos,
		updateCommunitiesList,
		updateCommunityDetails,
	} = useCurateActivity();

	const [listDataRefetching, setListDataRefetching] = useState(false);
	const [viewType, setViewType] = useState<TView>(defaultView as TView);
	const router = useRouter();

	const refetchListData = async (type: string) => {
		if (type !== 'list') return;
		setListDataRefetching(true);
		await refetchDashboardData?.();
		setListDataRefetching(false);
	};

	// Sync viewType with URL query param changes (from shallow navigation)
	useEffect(() => {
		if (!router.isReady) return;

		const urlView = router.query.view as TView | undefined;
		if (urlView && urlView !== viewType) {
			setViewType(urlView);
			refetchListData(urlView);
			// Reset post selection when view changes
			setSelectedVideos({});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, router.query.view]);

	const handleStatsChange = async (statusFilter: TFilterConfig['statusFilter']) => {
		setListDataRefetching(true);
		try {
			const updatedFilterConfig = {
				...DEFAULT_FILTER_CONFIG,
				statusFilter,
			};
			setFilterConfig(updatedFilterConfig);

			const communitiesResponse = await updateCommunitiesList({
				appFilter: updatedFilterConfig.appFilter,
				statusFilter: updatedFilterConfig.statusFilter,
			});

			// Check if the first community has an ID
			if (!communitiesResponse[0]?.id) {
				setCommunityDetails(null);
				return;
			}

			// Update filter config with selected community ID
			updatedFilterConfig.communityId = communitiesResponse[0].id;
			setFilterConfig(updatedFilterConfig);

			await updateCommunityDetails(updatedFilterConfig);
		} catch (error) {
			console.error('Error in handleStatsChange:', error);
		} finally {
			setListDataRefetching(false);
		}
	};

	const getCommunityDeails = async (filterConfig: any) => {
		try {
			await updateCommunityDetails(filterConfig);
		} catch (error) {
			console.error('Error in getCommunityDeails:', error);
		} finally {
			// ensure loading state is turned off
			setFetchingCommunityDetails(false);
		}
	};

	return (
		<CurateActivityTimelineProvider>
			<CuratePostProvider>
				<CardHeader className='p-0 pb-4'>
					<FiltersSection
						viewType={viewType}
						sourcePage={sourcePage}
						onViewChange={(type: 'list' | 'grid') => {
							updateQueryParams([{ key: 'view', value: type }]);
							setViewType(type);
							refetchListData(type);
							// Reset post selection state of list view
							setSelectedVideos({});
						}}
						onChangeConfig={getCommunityDeails}
						onSortBy={handleStatsChange}
					/>
				</CardHeader>
				<CardBody
					className='p-0'
					style={kind === 'onBoard' ? { height: 'calc(100vh - 385px)' } : undefined}
					isScrollable>
					{viewType === 'list' && <ListView isFetching={listDataRefetching} />}
					{viewType === 'grid' && <GridView />}
				</CardBody>
			</CuratePostProvider>
		</CurateActivityTimelineProvider>
	);
};

export default CurateDashboard;
