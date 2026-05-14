import { useRouter } from 'next/router';
import classNames from 'classnames';
import Card from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { useCurateActivity } from './Context/Activity';

type StatusKey = 'pending' | 'processing' | 'scheduled' | 'approved' | 'rejected';
type StatusColor = 'info' | 'warning' | 'success' | 'danger';

type StatusItem = {
	key: StatusKey;
	title: string;
	color: StatusColor;
};

interface ActivityMatrixProps {
	cancelOngoingLoad?: () => void;
}

const statusItems: StatusItem[] = [
	{ key: 'pending', title: 'Awaiting to post', color: 'warning' },
	{ key: 'processing', title: 'Processing', color: 'info' },
	{ key: 'scheduled', title: 'Scheduled to post', color: 'info' },
	{ key: 'approved', title: 'Approved', color: 'success' },
	{ key: 'rejected', title: 'Rejected', color: 'danger' },
];

// eslint-disable-next-line react/prop-types
const ActivityMatrix: React.FC<ActivityMatrixProps> = ({ cancelOngoingLoad }) => {
	const router = useRouter();
	// setting default view from URL query
	const { view = 'list' } = router.query;

	const {
		stats,
		filterConfig,
		setFilterConfig,
		fetchingCommunityDetails,
		setFetchingCommunityDetails,
		setSelectedVideos,
		updateCommunitiesList,
		updateCommunityDetails,
	} = useCurateActivity();

	// Note: Status initialization is handled by useCurateDashboardData
	// No useEffect needed here to avoid race conditions

	const handleStatusClick = async (key: StatusKey) => {
		// Prevent clicks while already loading to avoid race conditions
		if (fetchingCommunityDetails) {
			return;
		}

		// Cancel any ongoing initial load to prevent race conditions
		if (cancelOngoingLoad) {
			cancelOngoingLoad();
		}

		// Reset post selection state of list view
		setSelectedVideos({});

		const updatedFilterConfig = {
			...filterConfig,
			fromDate: undefined,
			toDate: undefined,
			statusFilter: key,
		};
		setFilterConfig(updatedFilterConfig);

		// Only fetch data for list view - grid view will handle its own fetching via useEffect
		if (view === 'list') {
			setFetchingCommunityDetails(true);

			try {
				const res = await updateCommunitiesList({
					statusFilter: updatedFilterConfig.statusFilter,
					appFilter: updatedFilterConfig.appFilter,
				});

				// Automatically select the first community if available
				if (res && res.length > 0) {
					updatedFilterConfig.communityId = res[0].id;
					setFilterConfig(updatedFilterConfig);
					await updateCommunityDetails(updatedFilterConfig);
				}
			} catch (error: any) {
				// The context methods already handle AbortErrors, so we only log other errors
				console.error('Error during status change fetch:', error);
			} finally {
				// ensure loading state is turned off
				setFetchingCommunityDetails(false);
			}
		}

		// Update URL - not using shallow routing to ensure grid view updates properly
		await router.push(
			{
				pathname: router.pathname,
				query: { ...router.query, status: key },
			},
			undefined,
		);
	};

	return (
		<Card
			className='p-4 mb-3 rounded-1'
			style={{ boxShadow: '0px 4px 20px 0px rgba(63, 63, 63, 0.10)' }}>
			{stats?.length > 0 && (
				<div className='row'>
					{statusItems.map((item, index) => {
						// Use router.query as source of truth for active state to work with shallow routing
						const currentStatus =
							(router.query.status as StatusKey) || filterConfig.statusFilter;
						const isActive = currentStatus === item.key;

						return (
							<div
								key={item.key}
								className={classNames(
									'col',
									index !== statusItems.length - 1 && 'border-end border-2',
								)}>
								<Button
									type='button'
									color={isActive ? 'info' : undefined}
									isLight
									isLink
									className='text-sm-start w-100 p-3'
									isDisable={fetchingCommunityDetails}
									onClick={() => handleStatusClick(item.key)}>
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
			)}
		</Card>
	);
};

export default ActivityMatrix;
