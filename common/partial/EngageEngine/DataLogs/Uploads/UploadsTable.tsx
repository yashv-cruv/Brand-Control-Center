import { useCallback } from 'react';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { useBrandRouter } from '@hooks/useBrandRouter';
import getImportStatus from '@common/partial/DataLogs/getImportStatus';
import getSource from '@common/partial/DataLogs/getSource';

import Tooltips from '@components/bootstrap/Tooltips';
// import showNotification from '@components/extras/showNotification';
// import { getUploadsVideoDetailsAPI } from '@lib/api/engageEngine';
import { UploadsLog } from '@common/partial/DataLogs/type';
import Link from 'next/link';
import { dashboardPagesMenu } from '../../../../../menu';

/**
 * Determines the redirect status for an upload log entry to decide which
 * video list view to navigate to (approved, pending, or processing).
 */
const getRedirectStatus = (item: UploadsLog): string => {
	if (item.status === 'failed') {
		return 'processing';
	}

	const totalImported = item.total_imported ?? 0;
	const totalApproved = item.total_approved ?? 0;

	if (
		(totalImported > 0 && totalApproved > 0) ||
		(totalImported === totalApproved && totalImported > 0) ||
		(totalImported > 0 && totalApproved > 0 && totalApproved < totalImported)
	) {
		return 'approved';
	}

	if (totalImported > 0 && totalApproved === 0) {
		return 'pending';
	}

	return '';
};

const UploadsTable = ({ taskLogs }: { taskLogs: UploadsLog[] }) => {
	const columns = [
		{
			tooltipText: '',
			key: 'Name',
			label: 'Name',
			isSort: true,
			style: { width: '35%', maxWidth: '200px' },
		},
		{
			tooltipText: '',
			key: 'Imported by',
			label: 'Imported by',
			isSort: false,
			style: { width: '17.6%', maxWidth: '500px' },
		},
		{
			tooltipText: '',
			key: 'Source',
			label: 'Source',
			isSort: true,
			style: { width: '10%', maxWidth: '150px' },
		},
		{
			tooltipText: '',
			key: 'Date',
			label: 'Date',
			isSort: true,
			style: { width: '10%', maxWidth: '180px' },
		},
		{
			tooltipText: '',
			key: 'Import status',
			label: 'Import status',
			isSort: true,
			style: { width: '18%', maxWidth: '180px' },
		},
		// {
		// 	tooltipText: '',
		// 	key: 'Posted',
		// 	label: 'Posted',
		// 	isSort: true,
		// 	style: { width: '10%', maxWidth: '50px' },
		// },
		{
			tooltipText: '',
			key: 'Total imported',
			label: 'Total imported',
			isSort: true,
			style: { width: '10%', maxWidth: '50px' },
		},
		{
			tooltipText: '',
			key: 'Total approved',
			label: 'Total approved',
			isSort: true,
			style: { width: '10%', maxWidth: '50px' },
		},
	];
	const router = useBrandRouter();

	const getVideoDetails = useCallback(
		(item: UploadsLog) => {
			const redirectStatus = getRedirectStatus(item);

			if (!redirectStatus) return;

			router.push(
				`/${dashboardPagesMenu.curate.subMenu.activity.path}?view=grid&taskId=${item.task_id}&name=${item.name}&status=${redirectStatus}`,
			);

			// getUploadsVideoDetailsAPI({
			// 	tracking_id: item.task_id,
			// 	status_filter: item.is_approved ? 'approved' : 'pending',
			// })
			// 	.then((res) => {
			// 		if (res.data.length > 0) {
			// 			const apiResponse = res.data[0];
			// 			// Navigate to manage/posts if posted, otherwise to curate
			// 			if (item.is_approved) {
			// 				router.push(
			// 					`${dashboardPagesMenu.manage.subMenu.posts.path}/${apiResponse.id}`,
			// 				);
			// 			} else {
			// 				router.push(
			// 					`${dashboardPagesMenu.curate.subMenu.viewPostDetails.path}?id=${
			// 						apiResponse.id
			// 					}&status=${
			// 						item.is_approved ? 'approved' : 'pending'
			// 					}&from_view=task_view`,
			// 				);
			// 			}
			// 		}
			// 	})
			// 	.catch((err) => {
			// 		const errorCode = err.response?.data?.code;
			// 		if (errorCode === '1003') {
			// 			showNotification('Oops, something went wrong!', 'No Data Found');
			// 		}
			// 	});
		},
		[router],
	);

	return (
		<div className='border border-radius-12'>
			<table className='table table-custom' style={{ tableLayout: 'fixed' }}>
				<thead>
					<tr>
						{columns.map((column) => (
							<th
								key={column.key}
								style={{
									...column.style,
									minWidth: '8px',
									wordWrap: 'break-word' as any,
									whiteSpace: 'normal',
									overflowWrap: 'break-word',
								}}
								className={classNames('p-3 text-gray-800', {
									'cursor-pointer': column.isSort,
								})}
								scope='col'>
								<div className='d-flex gap-1 align-items-center fw-semibold'>
									{column.tooltipText ? (
										<Tooltips
											title={column.tooltipText}
											placement='top'
											className='mb-3'>
											{column.label}
										</Tooltips>
									) : (
										column.label
									)}
								</div>
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{taskLogs && taskLogs.length > 0 ? (
						taskLogs.map((item) => (
							<tr key={item.task_id} className='cursor-default'>
								<td
									className={classNames({
										'text-primary cursor-pointer': !!getRedirectStatus(item),
									})}
									style={{
										maxWidth: 0,
									}}
									onClick={() => {
										if (getRedirectStatus(item)) {
											getVideoDetails(item);
										}
									}}>
									{item.status === 'failed' ? (
										<Link
											href={`${router.generatePath(
												dashboardPagesMenu.curate.subMenu.activity.path,
											)}?view=grid&taskId=${item.task_id}&name=${
												item.name
											}&status=${
												item.is_approved ? 'approved' : 'processing'
											}`}
											className='text-decoration-none'
											title={item.name}
											style={{
												display: '-webkit-box',
												WebkitLineClamp: 2,
												WebkitBoxOrient: 'vertical',
												overflow: 'hidden',
											}}>
											{item.name}
										</Link>
									) : (
										<span
											title={item.name}
											style={{
												display: '-webkit-box',
												WebkitLineClamp: 2,
												WebkitBoxOrient: 'vertical',
												overflow: 'hidden',
											}}>
											{item.name}
										</span>
									)}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{item?.imported_by ?? '-'}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{getSource(item.source)}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{dayjs(item.created_at).format('MMM DD, YYYY, hh:mm A')}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{getImportStatus(
										item.status,
										item?.message,
										item?.short_message,
										item?.scheduler_id,
										item?.scheduler_name,
									)}
								</td>
								<td>{item.total_imported ? item.total_imported : '-'}</td>
								<td>{item.total_approved ? item.total_approved : '-'}</td>
							</tr>
						))
					) : (
						<tr>
							<td className='text-center' colSpan={7}>
								No videos imported
							</td>
						</tr>
					)}
				</tbody>
			</table>
		</div>
	);
};

export default UploadsTable;
