import React from 'react';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import dayjs from 'dayjs';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { TUserReqHistory } from '../type';
import { RenderBadge } from './TableCells';

interface IUserRequestsHistoryTable {
	columns: any[];
	data: TUserReqHistory[];
}

const UserRequestsHistoryTable = ({ columns, data }: IUserRequestsHistoryTable) => {
	return (
		<div className='border border-radius-12'>
			<table className='table table-custom'>
				<thead>
					<tr>
						{columns.map((column) => (
							<th
								key={column.key}
								style={{
									...column.style,
									minWidth: '8px',
								}}
								className={classNames('p-3 text-gray-800 bg-gray-200', {
									'cursor-pointer': column.isSort,
								})}
								scope='col'>
								<div className='d-flex gap-1 align-items-center fw-semibold'>
									{/* eslint-disable-next-line no-nested-ternary */}
									<span>{column.label}</span>
								</div>
							</th>
						))}
					</tr>
				</thead>

				<tbody>
					{data.length > 0 ? (
						data.map((item) => (
							<tr key={item.id} className='cursor-default user-select-none'>
								<td className='text-gray-900 text-nowrap'>
									{item.action_at
										? dayjs(item.action_at).format('MMM DD, YYYY, hh:mm A')
										: '-'}
								</td>
								<td className='text-gray-900 text-nowrap'>
									{/* eslint-disable-next-line no-nested-ternary */}
									{item?.action_by_user_details?.nickname
										? `@${item.action_by_user_details.nickname}`
										: item.action_by_user_details.email}
								</td>
								<td className='text-gray-900 text-nowrap'>
									<span
										className={classNames(
											'align-items-center border border-radius-8 d-inline-flex fw-medium py-1 px-2',
											{
												'bg-l10-info text-primary border-info-subtle':
													item.status === 2,
											},
											{
												'bg-l10-danger text-danger border-danger-subtle':
													item.status === 3,
											},
										)}>
										{item.status === 3 ? 'Rejected' : 'Approved'}
									</span>
								</td>
								<td>
									<div className='d-flex align-items-center justify-content-start gap-2'>
										<Avatar
											className='flex-shrink-0'
											src={validateAvatar(
												item.user_details.is_avatar,
												item.user_details.profile_image,
											)}
											color='light'
											size={40}
											border={1}
										/>
										<div className='d-flex flex-column flex-grow-1'>
											<span className='text-gray-900'>
												{item?.user_details?.name}
											</span>
											<small className='text-gray-600'>
												@{item.user_details.nickname}
											</small>
										</div>
									</div>
								</td>
								<td aria-label='Request Type'>
									<RenderBadge type={item.type} />
								</td>
							</tr>
						))
					) : (
						<tr>
							<td colSpan={5} className='p-3 text-center'>
								No data found
							</td>
						</tr>
					)}
				</tbody>
			</table>
		</div>
	);
};

export default UserRequestsHistoryTable;
