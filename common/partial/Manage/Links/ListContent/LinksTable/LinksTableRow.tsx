'use client';

import { FC, memo } from 'react';
import Link from 'next/link';
import { generatePath } from '@hooks/useBrandRouter';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import Checks from '@components/bootstrap/forms/Checks';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import { formatNumberCompact } from '@common/function/numberFormatter';
import { downloadBlockedDomainCSVAPI } from '@lib/api/manage-links';
import { ListIcon } from '../../ListSidebar';
import { TButtonAction, TRow, TVariant } from './types';
import { dashboardPagesMenu } from '../../../../../../menu';
import { getProperUrl } from '../../../../../../helpers';

interface ListTableRowProps {
	row: TRow;
	variant: TVariant;
	checked?: boolean;
	isStatsFetched?: boolean;
	selectedBlockedTab?: 'blocked-links' | 'blocked-domains';
	handleSelect: (row: TRow) => void;
	handleAction: (row: TRow, action: TButtonAction) => void;
	canEditLinks?: boolean;
	canDeleteLinks?: boolean;
}

type TRenderDropdownOptions = {
	variant: TVariant;
	row: TRow;
	onAction: (row: TRow, action: TButtonAction) => void;
	selectedBlockedTab?: 'blocked-links' | 'blocked-domains';
	canEditLinks?: boolean;
	canDeleteLinks?: boolean;
};

const RenderDropdownOptions = memo(
	({
		variant,
		row,
		onAction,
		selectedBlockedTab,
		canEditLinks = false,
		canDeleteLinks = false,
	}: TRenderDropdownOptions) => {
		switch (variant) {
			case 'blocked':
				const isBlockedDomains = selectedBlockedTab === 'blocked-domains';
				return (
					<>
						<DropdownItem className='px-2'>
							<Button
								isLight
								rounded={1}
								icon='RemoveCircleOutline'
								isDisable={!canEditLinks}
								onClick={() =>
									onAction(row, isBlockedDomains ? 'unblock-domain' : 'unblock')
								}>
								{isBlockedDomains ? 'Unblock Domain' : 'Unblock Link'}
							</Button>
						</DropdownItem>
						{/* <DropdownItem className='px-2'>
						<Button
							isLight
							rounded={1}
							icon='History'
							// onClick={() => onAction(row, 'edit')}
						>
							Show Edit history
						</Button>
					</DropdownItem>
					<DropdownItem className='px-2'>
						<Button
							rounded={1}
							isLight
							icon='Delete'
							// onClick={() => onAction(row, 'delete')}
						>
							Delete link
						</Button>
					</DropdownItem> */}
					</>
				);
			default:
				return (
					<>
						{!row.is_blocked && (
							<>
								<DropdownItem className='px-2'>
									<Button
										isLight
										rounded={1}
										icon='Block'
										isDisable={!canEditLinks}
										onClick={() => onAction(row, 'block')}>
										Block link
									</Button>
								</DropdownItem>
								<DropdownItem className='px-2'>
									<Button
										isLight
										rounded={1}
										icon='Edit'
										isDisable={!canEditLinks}
										onClick={() => onAction(row, 'edit-link')}>
										Edit link
									</Button>
								</DropdownItem>
							</>
						)}
						{row.is_blocked && (
							<DropdownItem className='px-2'>
								<Button
									isLight
									rounded={1}
									icon='RemoveCircleOutline'
									isDisable={!canEditLinks}
									onClick={() => onAction(row, 'unblock')}>
									Unblock link
								</Button>
							</DropdownItem>
						)}
						{/* <DropdownItem className='px-2'>
						<Button
							rounded={1}
							isLight
							icon='Delete'
							onClick={() => onAction(row, 'delete')}>
							Delete link from the list
						</Button>
					</DropdownItem> */}
					</>
				);
		}
	},
);

const ActionMenu = memo(
	({
		row,
		variant,
		onAction,
		selectedBlockedTab,
		canEditLinks = false,
		canDeleteLinks = false,
	}: {
		row: TRow;
		variant: TVariant;
		onAction: (row: TRow, action: TButtonAction) => void;
		selectedBlockedTab?: 'blocked-links' | 'blocked-domains';
		canEditLinks?: boolean;
		canDeleteLinks?: boolean;
	}) => {
		return (
			<Button className='border-0 p-0' onClick={(e: any) => e.stopPropagation()}>
				<Dropdown direction='start'>
					<DropdownToggle hasIcon={false}>
						<Button className='px-2 border-radius-12 border-0 action-button'>
							<Icon icon='MoreHoriz' className='action-button-icon' />
						</Button>
					</DropdownToggle>
					<DropdownMenu className='py-2'>
						<RenderDropdownOptions
							row={row}
							variant={variant}
							onAction={onAction}
							selectedBlockedTab={selectedBlockedTab}
							canEditLinks={canEditLinks}
							canDeleteLinks={canDeleteLinks}
						/>
					</DropdownMenu>
				</Dropdown>
			</Button>
		);
	},
);

ActionMenu.displayName = 'TableRowActionMenu';

const TableRow: FC<ListTableRowProps> = ({
	row,
	variant,
	checked = false,
	isStatsFetched = true,
	selectedBlockedTab,
	handleSelect,
	handleAction,
	canEditLinks = false,
	canDeleteLinks = false,
}) => {
	const isBlockedDomains = variant === 'blocked' && selectedBlockedTab === 'blocked-domains';
	// Added function to render count or hyphen
	const renderCount = (count: number | null | undefined) => {
		if (count === null || count === undefined) {
			return '-';
		}
		return formatNumberCompact(count);
	};

	// Function to render stat with skeleton loader
	const renderStatValue = (value: number | null | undefined) => {
		if (!isStatsFetched) {
			return <Skeleton type='text' />;
		}
		if (value != null) {
			return formatNumberCompact(value);
		}
		return '-';
	};

	return (
		<tr className='cursor-default'>
			<td aria-label='Row selection'>
				<Checks
					className='cursor-pointer w-16px h-16px'
					checked={checked}
					onChange={() => handleSelect(row)}
				/>
			</td>
			<td aria-label='Links'>
				<div className='d-flex align-items-center gap-2'>
					{row?.is_blocked && <ListIcon size='sm' variant='blocked' />}
					<a
						className='text-decoration-none text-overflow-clamp-1 wb-break-all'
						href={getProperUrl(row?.link)}
						target='_blank'
						rel='noopener noreferrer'>
						{row?.link}
					</a>
				</div>
			</td>
			{isBlockedDomains && (
				<>
					<td className='p-3 text-gray-900' aria-label='Link count'>
						{renderCount(row?.link_count || 0)}
					</td>
					<td className='p-3 text-gray-900' aria-label='Blocked on'>
						{formatDate(row?.updated_at, 'DD MMM, YYYY')}
					</td>
					<td aria-label='Download'>
						<Button
							className='border-0 p-0'
							onClick={(e: any) => {
								e.stopPropagation();
								downloadBlockedDomainCSVAPI(row?.link, row?.id).catch((error) => {
									console.error('Failed to download CSV:', error);
								});
							}}>
							<Button className='px-2 border-radius-12 border-0 action-button'>
								<Icon icon='Download' className='action-button-icon' />
							</Button>
						</Button>
					</td>
				</>
			)}
			{variant !== 'blocked' && variant !== 'blocked-domains' && (
				<>
					<td className='p-3 text-gray-900' aria-label='Posts count'>
						{row?.posts_count ? (
							<Link
								className='hover-blue-text text-decoration-none text-gray-900'
								href={`${generatePath(
									dashboardPagesMenu.manage.subMenu.posts.path,
								)}?q=${row?.link}`}>
								{renderCount(row?.posts_count)}
							</Link>
						) : (
							renderCount(row?.posts_count)
						)}
					</td>
					<td className='p-3 text-gray-900' aria-label='In-View count'>
						<span className='text-gray-900'>{renderStatValue(row?.in_view_count)}</span>
					</td>
					<td className='p-3 text-gray-900' aria-label='Clicks count'>
						<span className='text-gray-900'>{renderStatValue(row?.clicks_count)}</span>
					</td>
					<td className='p-3 text-gray-900' aria-label='CTR count'>
						<span className='text-gray-900'>{renderStatValue(row?.ctr)}</span>
					</td>
					<td className='p-3 text-gray-900'>
						{formatDate(row?.created_at, 'DD MMM, YYYY')}
					</td>
				</>
			)}
			{!isBlockedDomains && (
				<td className='p-3 text-gray-900'>{formatDate(row?.updated_at, 'DD MMM, YYYY')}</td>
			)}
			<td aria-label='Action button'>
				<div className='d-flex justify-content-end'>
					<ActionMenu
						row={row}
						variant={variant}
						onAction={handleAction}
						selectedBlockedTab={selectedBlockedTab}
						canEditLinks={canEditLinks}
						canDeleteLinks={canDeleteLinks}
					/>
				</div>
			</td>
		</tr>
	);
};

export const LinksTableRow = memo(TableRow);
