import React, { useCallback, useEffect, useState } from 'react';
import { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import { PaginationConfigUploadsDataLogType, UploadsLog } from '@common/partial/DataLogs/type';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import showNotification from '@components/extras/showNotification';
import { getUploadsDataLogsAPI } from '@lib/api/engageEngine';
import Spinner from '@components/bootstrap/Spinner';
import dayjs from 'dayjs';
import { DateRangePicker } from 'react-date-range';
import Icon from '@components/icon/Icon';
import CustomSelect from '@components/CustomSelect';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import { getCommunityListAPI } from '@common/partial/OnboardSteps/BuildCommunities/api';
import { useBuildCommunitiesStore } from '@common/partial/OnboardSteps/BuildCommunities/store';
import UploadsTable from './UploadsTable';

const UploadsLogs = () => {
	const initialStartDate = new Date(new Date().setMonth(new Date().getMonth() - 3));
	const initialEndDate = new Date();
	const [isOpen, setIsOpen] = useState(false);
	const { setCommunityList } = useBuildCommunitiesStore((state) => ({
		setCommunityList: state.setCommunityList,
	}));
	const [paginationConfig, setPaginationConfig] = useState<PaginationConfigUploadsDataLogType>({
		source: 'all',
		from_date: dayjs(initialStartDate).toISOString(),
		to_date: dayjs(initialEndDate).toISOString(),
		status: 'all',
		page: 0,
		limit: 10,
	});
	const [taskLogsData, setTaskLogsData] = useState<{
		logs: UploadsLog[];
		total_logs: number;
	}>({
		logs: [],
		total_logs: 0,
	});
	const [isLoading, setIsLoading] = useState(false);
	const [selectedDateRange, setSelectedDateRange] = useState({
		startDate: initialStartDate,
		endDate: initialEndDate,
		key: 'selection',
	});

	const getDataLogsList = useCallback((config: PaginationConfigUploadsDataLogType) => {
		const filteredPayload = Object.fromEntries(
			Object.entries(config).filter(
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				([key, value]) => value !== null && value !== '' && value !== 'all',
			),
		);

		setIsLoading(true);
		getUploadsDataLogsAPI(filteredPayload)
			.then((res) => {
				setTaskLogsData(res.data);
			})
			.catch((err) => {
				const errorCode = err.response?.data?.code;
				if (errorCode === '1003') {
					showNotification('Oops, something went wrong!', 'No Data Found');
				}
			})
			.finally(() => setIsLoading(false));
	}, []);

	useEffect(() => {
		getDataLogsList(paginationConfig);
	}, [getDataLogsList, paginationConfig]);

	const getCommunityList = useCallback(() => {
		setIsLoading(true);
		setCommunityList([]);
		getCommunityListAPI({ statusFilter: 'all' })
			.then((res) => {
				if (res) {
					setCommunityList(res);
				}
			})
			.catch((err) => {
				const errorCode = err.response?.data?.code;
				if (errorCode === '1003') {
					showNotification('Oops, something went wrong!', 'No Data Found');
				}
			})
			.finally(() => setIsLoading(false));
	}, [setCommunityList]);

	useEffect(() => {
		getCommunityList();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const setCurrentPage = (page: number) => {
		setPaginationConfig((prevConfig) => ({ ...prevConfig, page: page - 1 }));
	};

	const setPerPage = (limit: number) => {
		setPaginationConfig((prevConfig) => ({ ...prevConfig, limit, page: 0 }));
	};

	const handleSelect = (ranges: any) => {
		setSelectedDateRange(ranges.selection);
	};

	const datePicker = (
		<div className='d-inline-block'>
			<DateRangePicker
				onChange={handleSelect}
				moveRangeOnFirstSelection={false}
				months={2}
				maxDate={new Date()}
				ranges={[selectedDateRange]}
				direction='horizontal'
			/>
			<div className='m-4 d-flex gap-2 justify-content-end'>
				<Button
					type='button'
					color='primary'
					onClick={() => {
						setPaginationConfig((prevConfig) => ({
							...prevConfig,
							from_date: dayjs(selectedDateRange.startDate).toISOString(),
							to_date: dayjs(selectedDateRange.endDate)
								.add(1, 'day')
								.subtract(1, 'second')
								.toISOString(),
							page: 0,
						}));
						setIsOpen(false);
					}}>
					Save
				</Button>
				<Button
					type='button'
					color='primary'
					isLink
					onClick={() => {
						const resetStartDate = new Date(
							new Date().setMonth(new Date().getMonth() - 3),
						);
						const resetEndDate = new Date();
						setSelectedDateRange({
							startDate: resetStartDate,
							endDate: resetEndDate,
							key: 'selection',
						});
					}}>
					Clear
				</Button>
			</div>
		</div>
	);

	return (
		<Card stretch className='rounded'>
			<CardHeader>
				<SubHeaderLeft>
					<h5 className='fw-semibold'>Imports</h5>
				</SubHeaderLeft>
				<SubHeaderRight>
					<div>
						<InputGroup className='text-start'>
							<InputGroupText>
								<Icon icon='CalendarToday' className='text-gray-600' size='lg' />
							</InputGroupText>
							<Dropdown isOpen={isOpen} setIsOpen={setIsOpen}>
								<DropdownToggle hasIcon={false}>
									<Button
										className='text-black bg-gray-100 fw-medium'
										isLight
										style={{
											boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
											borderRadius: '0px 12px 12px 0px',
										}}
										data-tour='date-range'>
										{`${dayjs(selectedDateRange.startDate).format(
											'D MMM, YYYY',
										)} - ${dayjs(selectedDateRange.endDate).format(
											'D MMM, YYYY',
										)}`}
									</Button>
								</DropdownToggle>
								<DropdownMenu
									className='position-absolute date-range-wrapper'
									onMouseLeave={() => {
										setSelectedDateRange({
											startDate: paginationConfig.from_date
												? new Date(paginationConfig.from_date)
												: initialStartDate,
											endDate: paginationConfig.to_date
												? new Date(paginationConfig.to_date)
												: initialEndDate,
											key: 'selection',
										});
										setIsOpen(!isOpen);
									}}>
									{datePicker}
								</DropdownMenu>
							</Dropdown>
						</InputGroup>
					</div>
					<div>
						<InputGroup className='text-start'>
							<InputGroupText>Status</InputGroupText>
							<CustomSelect
								options={[
									{ value: 'all', label: 'All' },
									{ value: 'processing', label: 'Processing' },
									{ value: 'completed', label: 'Completed' },
									{ value: 'failed', label: 'Failed' },
								]}
								placeholder='Select File Format'
								value={paginationConfig.status ?? ''}
								onChange={(value) =>
									setPaginationConfig((prevConfig: any) => ({
										...prevConfig,
										status: value,
										page: 0,
									}))
								}
								inputStyle={{
									width: '150px',
								}}
								borderRadius='0px 12px 12px 0px'
							/>
						</InputGroup>
					</div>
					<div>
						<InputGroup className='text-start'>
							<InputGroupText>Source</InputGroupText>
							<CustomSelect
								options={[
									{ value: 'all', label: 'All', icon: 'Apps' },
									{ value: 'local', label: 'Your Computer', icon: 'Computer' },
									{
										value: 'gdrive',
										label: 'Google Drive',
										icon: 'CustomGoogleDrive',
									},
									{ value: 'dropbox', label: 'Dropbox', icon: 'CustomDropbox' },
									{ value: 's3', label: 'S3 Bucket', icon: 'CustomS3Bucket' },
									{ value: 'rss', label: 'RSS Feed', icon: 'CustomRss' },
									{ value: 'json', label: 'JSON Feed', icon: 'CustomJson' },
									{ value: 'xml', label: 'XML Feed', icon: 'CustomXml' },
								]}
								placeholder='Select File Format'
								value={paginationConfig.source ?? ''}
								onChange={(value) =>
									setPaginationConfig((prevConfig: any) => ({
										...prevConfig,
										source: value,
										page: 0,
									}))
								}
								inputStyle={{
									width: '180px',
								}}
								borderRadius='0px 12px 12px 0px'
								dropdownMaxHeight='350px'
							/>
						</InputGroup>
					</div>
				</SubHeaderRight>
			</CardHeader>
			<CardBody isScrollable className='pt-0'>
				{isLoading && taskLogsData.logs.length === 0 ? (
					<div className='h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				) : (
					<UploadsTable taskLogs={taskLogsData.logs} />
				)}
			</CardBody>
			<PaginationButtons
				data={taskLogsData.total_logs}
				label='items'
				setCurrentPage={setCurrentPage}
				currentPage={paginationConfig.page + 1}
				perPage={paginationConfig.limit}
				setPerPage={setPerPage}
			/>
		</Card>
	);
};

export default UploadsLogs;
