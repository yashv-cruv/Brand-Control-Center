import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import classNames from 'classnames';
import React, { FC, useState } from 'react';
import Tooltips from '@components/bootstrap/Tooltips';
import Spinner from '@components/bootstrap/Spinner';
import { resendVerifiedSender } from '@lib/api/whiteLabelEmail';
import showNotification from '@components/extras/showNotification';
import { COLORS } from '@styles/colors';
import EditDetailsModal from './EditDetailsModal';
import RemoveSenderModal from './RemoveSenderModal';
import getSenderStatus from '../OnboardSteps/WhiteLabeledEmailSender/getSenderStatus';

interface ISMTPTableProps {
	activeTab: string;
	selectProvider: any;
	onUpdateDeleteSuccess(): void;
	columns: any;
	row?: any;
	formik: any;
	outboundDetails: { [key: string]: string };
	onEdit: () => void;
}

const SMTPTable: FC<ISMTPTableProps> = ({
	activeTab,
	selectProvider,
	onUpdateDeleteSuccess,
	columns,
	row,
	formik,
	outboundDetails,
	onEdit,
}) => {
	const [deleteSenderId, setDeleteSenderId] = useState<number>(0);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isOpenEditSender, setIsOpenEditSender] = useState<boolean>(false);
	const [isLoading, setIsLoading] = useState(false);

	const sendResendInvite = async (id: number) => {
		try {
			const data = await resendVerifiedSender({ id });
			if (data.code === 200) {
				showNotification('Success!', 'The Email has been sent successfully');
			}
			setIsLoading(false);
		} catch (error) {
			setIsLoading(false);
		}
	};

	const handleOnDelete = (id: number) => {
		setDeleteSenderId(id);
		setIsModalOpen(true);
	};

	const onSuccess = () => {
		setIsModalOpen(false);
		onUpdateDeleteSuccess();
		formik.resetForm();
	};

	return (
		<>
			<RemoveSenderModal
				id={deleteSenderId}
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onDeleteSuccess={onSuccess}
				activeTab={activeTab}
				selectProvider={selectProvider}
			/>
			<EditDetailsModal
				isOpenEditSender={isOpenEditSender && !isLoading}
				setIsOpenEditSender={setIsOpenEditSender}
				selectProvider={selectProvider}
				activeTab={activeTab}
				formik={formik}
				outboundDetails={outboundDetails}
			/>
			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{columns?.map((column: any) => (
								<th
									key={column.key}
									style={{
										...column.style,
										minWidth: '8px',
									}}
									aria-label={column.action ? 'action-col' : `${column.key}-col`}
									className={classNames('p-3 text-gray-800 bg-gray-200', {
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
						{row &&
							row.map((item: any, index: number) => (
								<tr key={index?.toString()}>
									<td className={activeTab === 'push' ? 'd-none' : ''}>
										<div className='align-items-center text- d-flex gap-2'>
											<div className='d-flex flex-column'>
												<div className='d-flex align-items-center'>
													<span
														className='fs-10px fw-medium'
														style={{
															borderRadius: '55px',
															backgroundColor: COLORS.blue200,
															padding: '2px 8px',
															margin: '2px 4px 1px 0px',
														}}>
														FROM
													</span>
													<span className='text-gray-900 fw-semibold me-1 text-overflow-clamp-1 fs-10px'>
														{item.from}
													</span>
												</div>
												{activeTab === 'email' && (
													<div className='d-flex align-items-center'>
														<span
															style={{
																borderRadius: '55px',
																backgroundColor: COLORS.blue200,
																padding: '2px 8px',
																margin: '2px 4px 1px 0px',
															}}
															className='text-body fs-10px fw-medium'>
															REPLY TO
														</span>
														<span className='text-gray-900 fw-semibold me-1 text-overflow-clamp-1 fs-10px'>
															{item.replyToEmailAddress}
														</span>
													</div>
												)}
											</div>
										</div>
									</td>
									{item.address && (
										<td>
											<span className='text-gray-900'>{item.address}</span>
										</td>
									)}
									{selectProvider === 'Genuin' && activeTab === 'email' && (
										<td>
											<span className='text-gray-900'>
												{getSenderStatus(item.status)}
											</span>{' '}
										</td>
									)}
									{item.novuIdentifier && (
										<td>
											<span className='text-gray-900'>
												{item.novuIdentifier}
											</span>
										</td>
									)}
									{item.ipPoolName && (
										<td>
											<span className='text-gray-900'>{item.ipPoolName}</span>
										</td>
									)}
									{item.identifier && (
										<td>
											<span className='text-gray-900'>{item.identifier}</span>
										</td>
									)}
									{item.baseUrl && (
										<td>
											<span className='text-gray-900'>{item.baseUrl}</span>
										</td>
									)}
									{item.user && (
										<td>
											<span className='text-gray-900'>{item.user}</span>
										</td>
									)}
									{item.domain && (
										<td>
											<span className='text-gray-900'>{item.domain}</span>
										</td>
									)}
									{item.region && (
										<td>
											<span className='text-gray-900'>{item.region}</span>
										</td>
									)}
									<td
										aria-label='action-col'
										onClick={(e) => e.stopPropagation()}>
										<Dropdown>
											<DropdownToggle hasIcon={false}>
												<Button
													icon='MoreHoriz'
													color='dark'
													isLight
													rounded={1}
												/>
											</DropdownToggle>
											<DropdownMenu size='sm' isAlignmentEnd>
												{!item.verified &&
													activeTab === 'email' &&
													selectProvider === 'Genuin' && (
														<DropdownItem>
															<Button
																isLight
																icon='Refresh'
																onClick={() => {
																	sendResendInvite(item.id);
																}}>
																Resend email
																{isLoading && (
																	<Spinner
																		isSmall
																		className='ms-2'
																	/>
																)}
															</Button>
														</DropdownItem>
													)}
												<DropdownItem>
													<Button
														isLight
														icon='Edit'
														onClick={() => {
															onEdit();
															setIsOpenEditSender(true);
														}}>
														Edit
														{isLoading && (
															<Spinner isSmall className='ms-2' />
														)}
													</Button>
												</DropdownItem>
												<DropdownItem>
													<Button
														isLight
														icon='Delete'
														onClick={() => {
															handleOnDelete(item.id);
														}}>
														Delete
														{isLoading && (
															<Spinner isSmall className='ms-2' />
														)}
													</Button>
												</DropdownItem>
											</DropdownMenu>
										</Dropdown>
									</td>{' '}
								</tr>
							))}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default SMTPTable;
