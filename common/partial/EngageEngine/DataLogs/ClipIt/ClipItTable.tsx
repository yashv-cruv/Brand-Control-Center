import Link from 'next/link';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { generatePath } from '@hooks/useBrandRouter';
import getImportStatus from '@common/partial/DataLogs/getImportStatus';
import getSource from '@common/partial/DataLogs/getSource';
import Tooltips from '@components/bootstrap/Tooltips';
import { ClipItLog } from '@common/partial/DataLogs/type';
import { dashboardPagesMenu } from '../../../../../menu';

const ClipItTable = ({ taskLogs }: { taskLogs: ClipItLog[] }) => {
	const columns = [
		{
			tooltipText: '',
			key: 'Source video',
			label: 'Source video',
			isSort: true,
			style: { width: '20%', maxWidth: '250px' },
		},
		{
			tooltipText: '',
			key: 'Imported by',
			label: 'Imported by',
			isSort: false,
			style: { width: '15%', maxWidth: '180px' },
		},
		{
			tooltipText: '',
			key: 'Source',
			label: 'Source',
			isSort: true,
			style: { width: '10%', maxWidth: '120px' },
		},
		{
			tooltipText: '',
			key: 'Imported at',
			label: 'Imported at',
			isSort: true,
			style: { width: '10%', maxWidth: '180px' },
		},
		{
			tooltipText: '',
			key: 'Import status',
			label: 'Import status',
			isSort: true,
			style: { width: '15%', maxWidth: '180px' },
		},
		{
			tooltipText: '',
			key: 'Generated at',
			label: 'Generated at',
			isSort: true,
			style: { width: '10%', maxWidth: '180px' },
		},
		{
			tooltipText: 'Total number of clips created from the uploaded long-form video.',
			key: 'Total created',
			label: 'Total created',
			isSort: true,
			style: { width: '10%', maxWidth: '100px' },
		},
		{
			tooltipText: 'Number of videos approved and posted by the user.',
			key: 'Total posted',
			label: 'Total posted',
			isSort: true,
			style: { width: '8%', maxWidth: '100px' },
		},
	];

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
							<tr key={item.task_id} className='cursor-pointer'>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
									<Link
										href={`${generatePath(
											dashboardPagesMenu.curate.subMenu.activity.path,
										)}?view=grid&taskId=${item.task_id}&name=${
											item.name
										}&status=${
											item.status === 'failed'
												? 'processing'
												: item.status === 'completed'
													? item.approved_count > 0
														? 'approved'
														: 'pending'
													: 'processing'
										}`}
										className='text-decoration-none'>
										{item.name}
									</Link>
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
									{item?.created_at
										? dayjs(item.created_at).format('MMM DD, YYYY, hh:mm A')
										: '-'}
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
									)}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{item?.generated_at
										? dayjs(item.generated_at).format('MMM DD, YYYY, hh:mm A')
										: '-'}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{item.total_count ? item.total_count : '-'}
								</td>
								<td
									style={{
										wordWrap: 'break-word' as any,
										whiteSpace: 'normal',
										overflowWrap: 'break-word',
									}}>
									{item.approved_count ? item.approved_count : '-'}
								</td>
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

export default ClipItTable;
