import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { TaskLogs } from '@common/partial/DataLogs/type';
import classNames from 'classnames';
import React, { useState } from 'react';
import { useOptionsStore } from '@providers/store';
import dayjs from 'dayjs';
import * as Yup from 'yup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { useFormik } from 'formik';
import Input from '@components/bootstrap/forms/Input';
import showNotification from '@components/extras/showNotification';
import { updateDataLogNoteAPI } from '@lib/api/engageEngine';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';
import getImportStatus from '@common/partial/DataLogs/getImportStatus';
import DropdownBrandComponent from '@common/partial/DataLogs/DropdownBrandComponent';
import DropdownSocialComponent from '@common/partial/DataLogs/DropdownSocialComponent';
import { hasPermission } from '@common/function/permissionUtils';

const SocialImportTable = ({
	taskLogs,
	setTaskLogsData,
}: {
	taskLogs: TaskLogs[];
	setTaskLogsData: any;
}) => {
	const brandId = useOptionsStore().brand?.brand_id;
	const [editableTaskId, setEditableTaskId] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const columns = [
		{
			tooltipText: '',
			key: 'Date',
			label: 'Date',
			isSort: true,
			style: { width: '18%' },
		},
		{
			tooltipText: '',
			key: 'Imported by',
			label: 'Imported by',
			isSort: false,
			style: { width: '11.14%' },
		},
		{
			tooltipText: '',
			key: 'Import status',
			label: 'Import status',
			isSort: true,
			style: { width: '15%' },
		},
		{
			tooltipText: '',
			key: 'Total brands',
			label: 'Total brands',
			isSort: true,
			style: { width: '8%' },
		},
		{
			tooltipText: 'Total number of social handles submitted',
			key: 'Total submitted',
			label: 'Total submitted',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: 'Total number of videos imported',
			key: 'Total imported',
			label: 'Total imported',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: 'Total number of video approved',
			key: 'Total approved',
			label: 'Total approved',
			isSort: true,
			style: { width: '10%' },
		},
		{
			tooltipText: '',
			key: 'Note',
			label: 'Note',
			isSort: true,
			style: { width: '11.14%' },
		},
		{ tooltipText: '', key: 'action', label: '', action: true, style: { width: '4%' } },
	];

	const formik = useFormik({
		initialValues: {
			note: '',
		},
		validationSchema: Yup.object({
			note: Yup.string().max(50, 'Note must be 50 characters or less'),
		}),
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: () => {},
	});

	const handleSaveNote = (taskId: string, note: string) => {
		setIsLoading(true);
		updateDataLogNoteAPI({
			task_id: taskId,
			note,
		})
			.then(() => {
				setTaskLogsData((prevData: any) => ({
					...prevData,
					logs: prevData.logs.map((log: any) =>
						log.task_id === taskId ? { ...log, note } : log,
					),
				}));
				setEditableTaskId(null);
			})
			.catch((err) => {
				const errorCode = err.response?.data?.code;
				if (errorCode === '1003') {
					showNotification('Oops, something went wrong!', 'Failed to save note');
				}
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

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
								aria-label={column.action ? 'action-col' : `${column.key}-col`}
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
										height: '60px',
									}}>
									<span className='text-overflow-clamp-1'>
										{dayjs(item.created_at).format('MMM DD, YYYY, hh:mm A')}
									</span>
								</td>
								<td>
									<span className='inline-block text-overflow-clamp-1'>
										{item?.imported_by ?? '-'}
									</span>
								</td>
								<td>
									{getImportStatus(
										item.status,
										item?.message,
										item?.short_message,
										item?.scheduler_id,
										item?.scheduler_name,
									)}
								</td>
								<td>
									<span>
										{' '}
										{item.metrics.total_brands ? (
											<DropdownBrandComponent
												brandId={brandId}
												taskLogData={item}
											/>
										) : (
											'-'
										)}
									</span>
								</td>
								<td>
									<span>
										{' '}
										{item.metrics.total_submitted ? (
											<DropdownSocialComponent
												brandId={brandId}
												taskLogData={item}
											/>
										) : (
											'-'
										)}
									</span>
								</td>
								<td>
									{item.metrics.total_imported
										? item.metrics.total_imported
										: '-'}
								</td>
								<td>
									{item.metrics.total_approved
										? item.metrics.total_approved
										: '-'}
								</td>
								{editableTaskId !== item.task_id ? (
									<>
										<td>
											{item.note && item.note.length > 0 ? (
												item.note
											) : (
												<span className='fw-medium text-gray-500'>
													Add note
												</span>
											)}
										</td>
										<td>
											<span>
												{' '}
												<Icon
													icon='CustomPen'
													className={
														!hasPermission('data_logs', 'edit')
															? 'is-disable-item'
															: 'text-gray-600'
													}
													size='lg'
													onClick={() => {
														setEditableTaskId(item.task_id);
														formik.setFieldValue('note', item.note);
													}}
												/>
											</span>
										</td>
									</>
								) : (
									<td colSpan={2}>
										<span>
											{' '}
											<InputGroup id='note' className='text-start'>
												<Input
													id='note'
													onChange={formik.handleChange}
													value={formik.values.note}
													isValid={formik.isValid}
													isTouched={formik.touched.note}
													invalidFeedback={formik.errors.note}
													placeholder='Add note'
												/>
												<InputGroupText>
													<div className='d-flex gap-2'>
														{isLoading ? (
															<Spinner color='primary' isSmall />
														) : (
															<>
																<Button
																	icon='Close'
																	color='primary'
																	size='sm'
																	isLink
																	className='p-0 m-0 w-25px h-25px'
																	onClick={() => {
																		setEditableTaskId(null);
																	}}
																/>
																<Button
																	icon='Check'
																	color='primary'
																	size='sm'
																	isLink
																	className='p-0 m-0 w-25px h-25px'
																	isDisable={!formik.isValid}
																	onClick={() => {
																		handleSaveNote(
																			item.task_id,
																			formik.values.note,
																		);
																	}}
																/>
															</>
														)}
													</div>
												</InputGroupText>
											</InputGroup>
										</span>
									</td>
								)}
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

export default SocialImportTable;
