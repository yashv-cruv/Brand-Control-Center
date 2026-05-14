import React, { FC, useEffect } from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import useSortableData from '@hooks/useSortableData';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { generateShareUrl } from '@common/function/generateShareUrl';
import { IGroupSubscriber } from './type';
import { SUBSCRIBERS_TABLE_COLUMNS } from './helpers';

interface IGroupSubscribersProps {
	data: IGroupSubscriber[];
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
}

const GroupSubscribersTable: FC<IGroupSubscribersProps> = ({
	data,
	paginationConfig,
	setPaginationConfig,
}) => {
	const clipboard = useClipboard();
	const { requestSort, sortConfig } = useSortableData(data);

	useEffect(() => {
		if (sortConfig) {
			setPaginationConfig({
				...paginationConfig,
				sortBy: sortConfig?.key,
				sortDir: sortConfig?.direction,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sortConfig]);

	return (
		<div className='border border-radius-12'>
			<table className='table table-custom'>
				<thead>
					<tr>
						{SUBSCRIBERS_TABLE_COLUMNS.map((column: any) => (
							<th
								key={column.key}
								onClick={() => {
									if (column.isSort) {
										requestSort(column.key);
									}
								}}
								style={{ ...column.style, minWidth: '8px' }}
								aria-label={column.action ? 'action-col' : `${column.key}-col`}
								className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
									'cursor-pointer': column.isSort,
								})}
								scope='col'>
								{column.label}
								{column.isSort && (
									// eslint-disable-next-line react/jsx-no-useless-fragment
									<>
										{sortConfig && sortConfig.key === column.key ? (
											<SvgCustomSort sortDir={sortConfig.direction ?? ''} />
										) : (
											<SvgCustomSort />
										)}
									</>
								)}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{data.map((subscriber: IGroupSubscriber) => (
						<tr key={subscriber.member_id}>
							<td aria-label={subscriber.nickname}>
								<TableCellWithAvatar
									avatarImage={{
										url: validateAvatar(
											subscriber.is_avatar,
											subscriber.profile_image,
										),
										fallback: 'user',
									}}
									title={subscriber.nickname}
									titlePrefix='@'
									subTitle={subscriber.name}
									redirectTo={generateShareUrl('profile', subscriber.nickname)}
									toolTipText='Open user profile in new tab'
									hasTextTruncate
								/>
							</td>

							<td aria-label='action-col'>
								<div className='d-flex justify-content-end'>
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												color='dark'
												isLight
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu>
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='AccountCircle'
													tag='a'
													href={subscriber.share_url}
													target='_black'
													rel='noreferrer'>
													View Profile
												</Button>
											</DropdownItem>
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='Share'
													onClick={() => {
														clipboard.copy(subscriber.share_url);
														showNotification('Link Copied!', '');
													}}>
													Share
												</Button>
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default GroupSubscribersTable;
