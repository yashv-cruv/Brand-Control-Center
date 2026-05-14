import React, { useEffect, useState } from 'react';
import { generatePath } from '@hooks/useBrandRouter';
import Card, { CardBody } from '@components/bootstrap/Card';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Button from '@components/bootstrap/Button';
import Select from '@components/bootstrap/forms/Select';
import { Options } from '@components/bootstrap/Option';
import Spinner from '@components/bootstrap/Spinner';
import { CommunityList } from '@common/partial/OnboardSteps/BuildCommunities/CommunityList';
import { useBuildCommunitiesStore } from '@common/partial/OnboardSteps/BuildCommunities/store';
import ActivityMatrix from '@common/partial/EngageEngine/Activity/Matrix';
import { TFilterBy } from '@type/activity-filter-types';
import { getEeStatusAPI } from '@lib/api/engageEngine';
import CreateAvatar from '@assets/img/create_avatar.png';
import { hasPermission } from '@common/function/permissionUtils';
import {
	eeGetActivityStatsAPI,
	getCommunityListAPI,
} from '@common/partial/OnboardSteps/BuildCommunities/api';
import ImportStatusAlertMessages from '@common/partial/Engage/Activity/ImportStatusAlertMessages';
import { ImportStatusData } from '@common/partial/EngageEngine/type';
import { dashboardPagesMenu } from '../../../../menu';

const EngageActivity = () => {
	const [filterBy, setFilterBy] = useState<TFilterBy>({
		statusFilter: 'all',
		appFilter: 'all',
	});
	const [importStatusData, setImportStatusData] = useState<ImportStatusData>(
		{} as ImportStatusData,
	);

	const [isLoading, setIsLoading] = useState(true);

	const { communityList, setCommunityList, activityMatrix, setActivityMatrix } =
		useBuildCommunitiesStore((state) => ({
			communityList: state.communityList,
			setCommunityList: state.setCommunityList,
			activityMatrix: state.activityMatrix,
			setActivityMatrix: state.setActivityMatrix,
		}));

	const getActivityStats = () => {
		eeGetActivityStatsAPI()
			.then((data) => {
				if (data.code === 200) {
					setActivityMatrix([
						{ label: 'Processing', count: data.data.inprogress },
						{ label: 'Awaiting approval', count: data.data.pending },
						{ label: 'Approved', count: data.data.approved },
						{ label: 'Rejected', count: data.data.rejected },
					]);
				}
			})
			.catch((error) => {
				return error;
			});
	};

	const getCommunityList = (filter: TFilterBy) => {
		getCommunityListAPI({
			statusFilter: filter.statusFilter,
			appFilter: filter.appFilter === 'all' ? null : filter?.appFilter,
		})
			.then((res) => {
				if (res) {
					setCommunityList(res);
				}
			})
			.finally(() => setIsLoading(false));

		setFilterBy({ statusFilter: filter.statusFilter, appFilter: filter.appFilter });
	};

	const getImportStatus = () => {
		getEeStatusAPI().then((data) => {
			if (data.code === 200) {
				setImportStatusData(data?.data);
			}
		});
	};

	useEffect(() => {
		getImportStatus();
		getActivityStats();
		getCommunityList({ statusFilter: 'all', appFilter: 'all' });
		setIsLoading(true);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const initialValue = 0;
	const sumOfMatrix = activityMatrix?.reduce((accumulator, currentValue) => {
		return accumulator + currentValue.count;
	}, initialValue);
	return (
		<>
			{isLoading && (
				<Card
					stretch
					className='rounded-1 d-flex align-items-center justify-content-center'>
					<Spinner color='primary' />
				</Card>
			)}

			{!isLoading && sumOfMatrix === 0 && (
				<Card stretch className='py-3 px-3 mb-3 rounded-1'>
					<ImportStatusAlertMessages importStatusData={importStatusData} />

					<div className='d-flex flex-column align-items-center justify-content-center bg-gray-100 rounded-1 h-100'>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={CreateAvatar}
							style={{
								height: '186px',
							}}
							alt='CreateAvatar'
						/>
						<div className='d-flex flex-column text-center w-75'>
							<h5 className='fw-semibold'>No Content Yet</h5>
							<p>
								You haven't generated any content to review and approve.
								<br />
								Once you do, it will show up here, ready to be posted to your
								community.
							</p>
						</div>
						<Button
							icon='Add'
							color='primary'
							tag='a'
							to={generatePath(dashboardPagesMenu.curate.subMenu.socialImport.path)}
							rounded={1}
							isDisable={!hasPermission('activity', ['create', 'edit'], true)}>
							Import Videos
						</Button>
					</div>
				</Card>
			)}

			{!isLoading && sumOfMatrix > 0 && (
				<>
					<ActivityMatrix
						activityMatrix={activityMatrix}
						filterBy={filterBy}
						getCommunityList={getCommunityList}
					/>

					<ImportStatusAlertMessages importStatusData={importStatusData} />

					<Card className='py-3 px-3 mb-3 rounded-1'>
						{activityMatrix?.length > 0 && (
							<div className='row'>
								<div className='col-sm-6 col-md-9 col-lg-8 col-xl-9 d-flex gap-3 button-tabs'>
									<Button
										color='primary'
										isLight={filterBy.statusFilter !== 'all'}
										onClick={() => {
											if (filterBy.statusFilter !== 'all') {
												getCommunityList({
													statusFilter: 'all',
													appFilter: filterBy.appFilter,
												});
											}
										}}>
										All
									</Button>
									<Button
										color='primary'
										onClick={() => {
											if (filterBy.statusFilter !== 'pending') {
												getCommunityList({
													statusFilter: 'pending',
													appFilter: filterBy.appFilter,
												});
											}
										}}
										isLight={filterBy.statusFilter !== 'pending'}
										isActive={filterBy.statusFilter === 'pending'}>
										Pending
									</Button>
									<Button
										color='primary'
										isLight={filterBy.statusFilter !== 'approved'}
										isActive={filterBy.statusFilter === 'approved'}
										onClick={() => {
											if (filterBy.statusFilter !== 'approved') {
												getCommunityList({
													statusFilter: 'approved',
													appFilter: filterBy.appFilter,
												});
											}
										}}>
										Approved
									</Button>
									<Button
										color='primary'
										isLight={filterBy.statusFilter !== 'rejected'}
										onClick={() => {
											if (filterBy.statusFilter !== 'rejected') {
												getCommunityList({
													statusFilter: 'rejected',
													appFilter: filterBy.appFilter,
												});
											}
										}}>
										Rejected
									</Button>
								</div>
								<div className='col-sm-6 col-md-3 col-lg-4 col-xl-3'>
									<InputGroup>
										<InputGroupText
											tag='label'
											htmlFor='filter_by'
											className='fw-normal text-gray-600'>
											Filter By
										</InputGroupText>
										<Select
											id='filter_by'
											ariaLabel='Filter By'
											onChange={(e: React.FocusEvent<HTMLInputElement>) => {
												const { value }: any = e.target;
												getCommunityList({
													statusFilter: filterBy.statusFilter,
													appFilter: value ?? null,
												});
											}}
											placeholder='Select'
											value={filterBy.appFilter ?? ''}>
											<Options
												list={[
													{ label: 'All', value: 'all' },
													{
														label: 'Social Import',
														value: 'social_import',
													},
													{
														label: 'Uploads',
														value: 'uploads',
													},
													{
														label: 'Clip it',
														value: 'clipit',
													},
												]}
											/>
										</Select>
									</InputGroup>
								</div>
							</div>
						)}
					</Card>

					<Card stretch className='rounded-1'>
						<CardBody isScrollable className='overflow-x-hidden pt-0'>
							{communityList?.length === 0 && (
								<div className='d-flex align-items-center justify-content-center h-100'>
									<p className='fw-medium text-gray-600'>No communities found</p>
								</div>
							)}

							{communityList?.length > 0 && (
								<div className='row'>
									<div className='col-12 position-relative'>
										<CommunityList
											importDetails={{ handle: '' }}
											kind='ENGAGE_ENGINE'
											filterBy={filterBy}
										/>
									</div>
								</div>
							)}
						</CardBody>
					</Card>
				</>
			)}
		</>
	);
};

export default EngageActivity;
