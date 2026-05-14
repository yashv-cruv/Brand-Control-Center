import { FC, useEffect, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Checks from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';
import { dashboardPagesMenu } from '../../../../../menu';

export interface TEmailTableData {
	template_id: string;
	status: boolean;
	name: string;
	frequency: number;
	delivered_count: number;
	unique_opens_count: number;
	unique_clicks_count: number;
	unsubscribe_count: number;
	is_live: boolean;
	type: number;
	workflow_name: string;
}

interface ICommunitiesTable {
	data: TEmailTableData[];
}

const EmailTable: FC<ICommunitiesTable> = ({ data }) => {
	const router = useBrandRouter();
	const [tableData, setTableData] = useState<TEmailTableData[]>([]);

	useEffect(() => {
		// Initialize the table data when the component mounts or when data changes
		setTableData([...data]);
	}, [data]);

	const getTypeName = (type: number) => {
		switch (type) {
			case 0:
				return 'Invite';
			case 1:
				return 'Reminder';
			default:
				return '';
		}
	};

	const getFrequencyName = (type: number) => {
		switch (type) {
			case 0:
				return 'Immediately';
			case 1:
				return 'Weekly';
			default:
				return '';
		}
	};

	const TableColumns = [
		{ key: 'workflow_name', label: 'Template Name', sort: false },
		{ key: 'status', label: 'Status', sort: false },
		{ key: 'type', label: 'Type', sort: false },
		{ key: 'frequency', label: 'Frequency', sort: false },
		{ key: 'action', label: '', action: true, sort: false },
	];

	return (
		<div className='border border-radius-12'>
			<table className='table table-custom mb-0'>
				<thead>
					<tr>
						{TableColumns.map((column) => (
							<th key={column.key} aria-label={column.action ? 'action-col' : ''}>
								<div className='d-flex gap-1 align-items-center'>
									{/* {column.checkbox ? (
											<input
												type='checkbox'
												checked={allSelected}
												ref={(el) => {
													if (el) el.indeterminate = isIndeterminate;
												}}
												onChange={toggleSelectAll}
											/>
										) : ( */}
									<span>{column.label}</span>
									{/* )} */}
								</div>
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{tableData?.map((item: TEmailTableData) => {
						// const isSelected = isRowSelected(item);
						return (
							<tr
								key={item.template_id}
								// className={isSelected ? 'table-active' : ''}
								onClick={() => {
									router.push(
										`${dashboardPagesMenu.grow.subMenu.emailCommunication.path}/${item.template_id}`,
									);
								}}>
								{/* 1: Select */}
								{/* <td aria-label='Select Row'>
										<input
											type='checkbox'
											checked={isSelected}
											id={`select-${item.workflow_name}`}
											onChange={() => toggleRowSelection(item)}
											onClick={(e) => e.stopPropagation()}
										/>
									</td> */}

								{/* 2: Template Name */}
								<td>{item.name}</td>

								{/* 3: Status */}
								<td className='p-3' aria-label='Status'>
									<Tooltips title='Activated' placement='top' className='mb-2'>
										<Checks
											type='switch'
											id={`status-${item.template_id}`}
											name={`status-${item.template_id}`}
											onChange={() => {
												// DO NOTHING: this function can be used when we want to enable the toggle
												// handleToggleStatus(e, item)
											}}
											checked={item.status}
											onClick={(e) => e.stopPropagation()}
											disabled={!hasPermission('emails', 'edit')}
											className='w-40px h-24px'
										/>
									</Tooltips>
								</td>

								{/* 4: Type */}
								<td className='p-3'>{getTypeName(item.type)}</td>

								{/* 5: Frequency */}
								<td className='p-3'>{getFrequencyName(item.frequency)}</td>

								{/* 6: Delivered Count */}
								{/* <td className='p-3'>{item.delivered_count}</td> */}

								{/* 7: Unique Opens Count */}
								{/* <td className='p-3'>{item?.unique_opens_count}</td> */}

								{/* 8: Unique Clicks Count */}
								{/* <td className='p-3'>{item.unique_clicks_count}</td> */}

								{/* 9: Unsubscribe Count */}
								{/* <td className='p-3'>{item.unsubscribe_count}</td> */}

								{/* Actions */}
								<td
									className='p-3 text-gray-900'
									aria-label='Actions'
									onClick={(e) => e.stopPropagation()}>
									<Button
										className='border-0 p-0'
										onClick={(e: any) => {
											e.stopPropagation();
										}}>
										<Dropdown direction='start'>
											<DropdownToggle hasIcon={false}>
												<Button className='px-2 border-radius-12 border-0 action-button'>
													<Icon
														icon='MoreHoriz'
														className='action-button-icon'
													/>
												</Button>
											</DropdownToggle>
											<DropdownMenu className='py-2'>
												<DropdownItem>
													<Button
														isLight
														icon='Create'
														isDisable={!hasPermission('emails', 'edit')}
														tag='a'
														to={router.generatePath(
															`${dashboardPagesMenu.grow.subMenu.emailCommunication.path}/${item.template_id}`,
														)}>
														Edit Email
													</Button>
												</DropdownItem>
												<DropdownItem
													className='px-2'
													onClick={(e) => {
														e.stopPropagation();
														showNotification(
															'Preview',
															`Previewing ${item.name} template`,
														);
													}}>
													<div>
														<Icon
															icon='RemoveRedEye'
															className='me-2'
														/>
														<small className='text-gray-600'>
															Preview
														</small>
													</div>
												</DropdownItem>
											</DropdownMenu>
										</Dropdown>
									</Button>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
};

export default EmailTable;
