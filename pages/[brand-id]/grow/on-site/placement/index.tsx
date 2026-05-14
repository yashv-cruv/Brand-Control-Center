import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import classNames from 'classnames';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import { usePlacementStore } from '@common/partial/Grow/Placement/store';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import showNotification from '@components/extras/showNotification';
import {
	// createPlacementAPI,
	deletePlacementAPI,
	getPlacementListAPI,
	placementDownloadAPI,
} from '@lib/api/placement';
import Tooltips from '@components/bootstrap/Tooltips';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import PlacementCard from '@common/partial/Grow/Placement/PlacementCard';
import AnalyticsDashboard from '@common/partial/CommonAnalyticsDashboard';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import EmptyState from '@common/partial/CommonEmptyState';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { debounce } from '../../../../../helpers/helpers';
import OnsiteSubheader from '../../../../_layout/_subheaders/OnsiteSubheader';
import { dashboardPagesMenu } from '../../../../../menu';

type TAnalyticsCard = {
	selectedPlacement: string;
	setSelectedPlacement: (id: string) => void;
};

const AnalyticsCard = ({ selectedPlacement, setSelectedPlacement }: TAnalyticsCard) => {
	return (
		<div
			className={classNames('d-flex rounded-1 border gap-2 mb-3 p-3', {
				'border-primary': selectedPlacement === '0',
			})}
			onClick={() => setSelectedPlacement('0')}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					setSelectedPlacement('0');
				}
			}}
			role='button'
			tabIndex={0}>
			<div className='d-flex align-items-center'>
				<Icon
					className='cursor-pointer flex-shrink-0 me-2'
					size='2x'
					icon='Analytics'
					color='primary'
				/>
				<strong className='flex-shrink-0'>Global Analytics</strong>
			</div>
		</div>
	);
};

// @ts-ignore
const searchDebounce = debounce((val: string, setSearchInputVal: (val: string) => void) => {
	setSearchInputVal(val);
}, 400);

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { track } = useRudderEvents();

	const { placementList, setPlacementList } = usePlacementStore();
	const [isListFetching, setIsListFetching] = useState(true);
	const [selectedPlacement, setSelectedPlacement] = useState('');
	const [downloadingCsv, setDownloadingCsv] = useState(false);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [filteredPlacementList, setFilteredPlacementList] = useState([]);

	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [isLoadingDeleted, setIsLoadingDeleted] = useState(false);
	const [deleteItemModal, setDeleteItemModal] = useState({
		name: '',
		id: '',
	});

	const deletePlacement = (id: string) => {
		setIsLoadingDeleted(true);
		deletePlacementAPI(id)
			.then((data) => {
				if (data.code === 200) {
					setPlacementList(
						placementList.filter((placement: any) => placement._id !== id),
					);
					setFilteredPlacementList(
						placementList.filter((placement: any) => placement._id !== id),
					);
					setIsDeleteModalOpen(false);
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
							Placement deleted successfully.
						</>,
						'',
					);
					setSelectedPlacement(placementList[0]._id);
					track('DeletePlacement', {});
				}
			})
			.catch((error) => {
				console.error('DELETE PLACEMENT API ERROR::', error);
			})
			.finally(() => setIsLoadingDeleted(false));
	};

	const getPlacementData = () => {
		getPlacementListAPI()
			.then((data) => {
				if (data.code === 200) {
					setPlacementList(data.data.placements);
					setFilteredPlacementList(data.data.placements);
					setSelectedPlacement(
						data?.data?.placements?.length > 0 ? '0' : data.data.placements[0]?._id,
					);
				}
			})
			.catch((error) => {
				console.error('GET PLACEMENT LIST ERROR::', error);
			})
			.finally(() => setIsListFetching(false));
	};
	useEffect(() => {
		getPlacementData();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		searchDebounce(val, (debouncedVal: any) => {
			const lowerCaseVal = debouncedVal.toLowerCase();
			const filtered = placementList.filter((placement: any) =>
				placement.name.toLowerCase().includes(lowerCaseVal),
			);
			setFilteredPlacementList(filtered);
		});
	};

	const handleCsvDownload = () => {
		setDownloadingCsv(true);
		placementDownloadAPI()
			.then(() => {
				track('Placement Downloaded', {});
			})
			.catch(() => {
				showNotification('Oops, something went wrong!', 'Failed to download CSV');
			})
			.finally(() => setDownloadingCsv(false));
	};

	if (isListFetching) {
		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		return <LoaderComponent />;
	}

	return (
		<PageWrapper>
			<Head>
				<title>Placements</title>
			</Head>
			<OnsiteSubheader activeTab='placement' />
			{/* <DeleteEmbedModal
				isOpen={isDeleteModalOpen}
				setIsOpen={setIsDeleteModalOpen}
				deleteItem={deleteItemModal}
				isLoadingDeleted={isLoadingDeleted}
				onDelete={(id: string) => deleteEmbed(id)}
			/> */}
			<GenericModal
				isOpen={isDeleteModalOpen}
				config={modalConfigs.deletePlacement}
				items={deleteItemModal}
				isLoading={isLoadingDeleted}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={(id: any) => deletePlacement(id)}
			/>
			<Page container='fluid' className='embed pt-2'>
				{placementList.length > 0 ? (
					<div className='row h-100'>
						<div className='col embed-container-left'>
							<Card stretch className='rounded-4'>
								<CardHeader>
									<CardLabel>
										<CardTitle tag='h4' className='h4'>
											Placements{' '}
											<span className='text-gray-600 fw-light fs-5'>
												({placementList.length})
											</span>
										</CardTitle>
									</CardLabel>
									<CardActions>
										<Tooltips
											className='mb-2'
											placement='top'
											title='Download CSV'>
											<Button
												className='border-radius-8'
												icon={downloadingCsv ? '' : 'Download'}
												color='primary'
												isLight
												onClick={handleCsvDownload}
												isDisable={downloadingCsv}>
												{downloadingCsv && <Spinner isSmall />}
											</Button>
										</Tooltips>
										<Button
											className='border-radius-8'
											icon='Add'
											color='primary'
											isLight
											isDisable={!hasPermission('placement', 'create')}
											// tag='a'
											// to='/grow/on-site/placement/preview/style?type=new'
											// onClick={async () => {
											// 	const resp = await createPlacementAPI({});
											// 	console.log(resp.data);
											// 	route.push(
											// 		`/grow/on-site/placement/${resp.data._id}/style?type=new`,
											// 	);
											// }}
											onClick={() => {
												router.push(
													`${dashboardPagesMenu.grow.subMenu.placement.path}/new/style?type=new`,
												);
											}}
										/>
									</CardActions>
								</CardHeader>
								<CardBody isScrollable className='pt-0'>
									<InputGroup className='mb-3 mt-1'>
										<InputGroupText className='px-2'>
											<Icon
												icon='Search'
												className='text-gray-500 fs-3'
												size='lg'
											/>
										</InputGroupText>
										<Input
											id='search-input'
											onChange={(e: any) => handleSearch(e?.target?.value)}
											value={searchInputVal}
											placeholder='Search by Placement Name'
										/>
									</InputGroup>
									<AnalyticsCard
										selectedPlacement={selectedPlacement}
										setSelectedPlacement={setSelectedPlacement}
									/>
									{filteredPlacementList.length === 0 ? (
										<p>No placements match your search.</p>
									) : (
										<div>
											{filteredPlacementList?.map((placement: any) => (
												<PlacementCard
													placement={placement}
													selectedPlacement={selectedPlacement}
													setSelectedPlacement={setSelectedPlacement}
													setDeleteItemModal={setDeleteItemModal}
													setIsDeleteModalOpen={setIsDeleteModalOpen}
												/>
											))}
										</div>
									)}
								</CardBody>
							</Card>
						</div>
						<div className='col'>
							<Card stretch className='rounded-4'>
								<CardBody isScrollable>
									<AnalyticsDashboard
										dashboardID='grow-placement'
										urlParams={
											selectedPlacement === '0'
												? {
														brand_id:
															useOptionsStore?.getState()?.brand
																?.brand_id,
													}
												: { placement_id: selectedPlacement }
										}
										supersetID={process.env.NEXT_PUBLIC_PLACEMENT_SUPERSET_ID}
										iframeWrapperStyles={{
											height: 'calc(100vh - 200px)',
											visibility: 'hidden',
										}}
									/>
								</CardBody>
							</Card>
						</div>
					</div>
				) : (
					<Card stretch className='rounded-1'>
						<CardBody>
							<EmptyState
								iconName='Ballot'
								title='There are no placements!'
								subTitle='All available placements will show here.'
								action={{
									label: 'New Placement',
									props: {
										icon: 'Add',
										// tag: 'a',
										// to: '/grow/on-site/placement/preview?type=new',
										isLight: true,
										isDisable: !hasPermission('placement', 'create'),
										onClick: () => {
											// const resp = await createPlacementAPI({});
											router.push(
												`${dashboardPagesMenu.grow.subMenu.placement.path}/new/style?type=new`,
											);
										},
									},
								}}
							/>
						</CardBody>
					</Card>
				)}
			</Page>
		</PageWrapper>
	);
};

const LoaderComponent = () => {
	return (
		<PageWrapper>
			<Head>
				<title>Placements</title>
			</Head>
			<Page container='fluid'>
				<Card
					stretch
					className='h-100 w-100 text-center d-flex align-items-center justify-content-center rounded-4'>
					<Spinner color='primary' />
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
