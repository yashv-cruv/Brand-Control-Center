import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { TFilterBy } from '@type/activity-filter-types';
import { dashboardPagesMenu } from '../../../../menu';

interface ActivityItem {
	count: number;
	label: string;
}

interface ActivityMatrixProps {
	activityMatrix: ActivityItem[];
	filterBy: TFilterBy;
	getCommunityList: (params: any) => void;
}

const ActivityMatrix: React.FC<ActivityMatrixProps> = ({
	activityMatrix,
	filterBy,
	getCommunityList,
}: any) => {
	const router = useBrandRouter();

	const statusFilters: any[] = ['processing', 'pending', 'approved', 'rejected'];
	const colors: any[] = ['info', 'warning', 'success', 'danger'];

	return (
		<Card className='py-3 px-3 mb-3 rounded-1'>
			{activityMatrix?.length > 0 && (
				<div className='row'>
					{activityMatrix.map((item: ActivityItem, index: number) => {
						const statusFilter = statusFilters[index];

						return (
							<div className='col' key={statusFilter}>
								<Button
									className={classNames(
										'border-0 rounded-0 text-sm-start w-100 p-0',
										index !== activityMatrix.length - 1 &&
											'border-2 border-end',
									)}
									onClick={() => {
										if (index === 0) {
											router.replace(
												dashboardPagesMenu.curate.subMenu.activityLogs.path,
											);
										} else if (filterBy.statusFilter !== statusFilter) {
											getCommunityList({
												statusFilter,
												appFilter: filterBy.appFilter,
											});
										}
									}}>
									<h4 className='fw-semibold'>{item.count}</h4>
									<Icon
										icon='Circle'
										size='sm'
										color={colors[index]}
										className='w-8px h-8px'
									/>{' '}
									<span className='fw-medium'>{item.label}</span>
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
