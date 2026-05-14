import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import classNames from 'classnames';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { generatePath } from '@hooks/useBrandRouter';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import { useEmbedStore } from '@common/partial/Embed/store';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import showNotification from '@components/extras/showNotification';
import { brandContentUrlExportAPI, deleteEmbedAPI, getEmbedListAPI } from '@lib/api/embed';
import Tooltips from '@components/bootstrap/Tooltips';
import { useRudderEvents } from '@providers/useRudderAnalytics';
// import DeleteEmbedModal from '@common/partial/Embed/DeleteEmbedModal';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import EmbedCard from '@common/partial/Embed/EmbedCard';
import AnalyticsDashboard from '@common/partial/CommonAnalyticsDashboard';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import EmptyState from '@common/partial/CommonEmptyState';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { debounce } from '../../../../../helpers/helpers';
import OnsiteSubheader from '../../../../_layout/_subheaders/OnsiteSubheader';
import { dashboardPagesMenu } from '../../../../../menu';

type TAnalyticsCard = {
	selectedEmbed: string;
	setSelectedEmbed: (id: string) => void;
};

const AnalyticsCard = ({ selectedEmbed, setSelectedEmbed }: TAnalyticsCard) => {
	return (
		<div
			className={classNames('d-flex rounded-1 border gap-2 mb-3 p-3', {
				'border-primary': selectedEmbed === '0',
			})}
			onClick={() => setSelectedEmbed('0')}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					setSelectedEmbed('0');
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
	const { track } = useRudderEvents();

	const { embedList, setEmbedList } = useEmbedStore();
	const [isListFetching, setIsListFetching] = useState(true);
	const [selectedEmbed, setSelectedEmbed] = useState('');
	const [downloadingCsv, setDownloadingCsv] = useState(false);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [filteredEmbedList, setFilteredEmbedList] = useState([]);

	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [isLoadingDeleted, setIsLoadingDeleted] = useState(false);
	const [deleteItemModal, setDeleteItemModal] = useState({
		name: '',
		id: '',
	});

	const deleteEmbed = (id: string) => {
		setIsLoadingDeleted(true);
		deleteEmbedAPI(id)
			.then((data) => {
				if (data.code === 200) {
					setEmbedList(embedList.filter((emb: any) => emb._id !== id));
					setFilteredEmbedList(embedList.filter((emb: any) => emb._id !== id));
					setIsDeleteModalOpen(false);
					showNotification('Success', 'Embed deleted successfully.');
					setSelectedEmbed(embedList[0]._id);
					track('DeleteEmbed', {});
				}
			})
			.catch((error) => {
				console.error('DELETE EMBED API ERROR::', error);
			})
			.finally(() => setIsLoadingDeleted(false));
	};

	useEffect(() => {
		getEmbedListAPI()
			.then((data) => {
				if (data.code === 200) {
					setEmbedList(data.data.embeds);
					setFilteredEmbedList(data.data.embeds);
					setSelectedEmbed(
						data?.data?.embeds?.length > 0 ? '0' : data.data.embeds[0]._id,
					);
				}
			})
			.catch((error) => {
				console.error('GET EMBED LIST ERROR::', error);
			})
			.finally(() => setIsListFetching(false));

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		searchDebounce(val, (debouncedVal: any) => {
			const lowerCaseVal = debouncedVal.toLowerCase();
			const filtered = embedList.filter((embed: any) =>
				embed.name.toLowerCase().includes(lowerCaseVal),
			);
			setFilteredEmbedList(filtered);
		});
	};

	const handleCsvDownload = () => {
		setDownloadingCsv(true);
		brandContentUrlExportAPI()
			.then(() => {
				track('EmbedDownloaded', {});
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
				<title>Embed List</title>
			</Head>
			<OnsiteSubheader activeTab='embed' />

			{/* <DeleteEmbedModal
				isOpen={isDeleteModalOpen}
				setIsOpen={setIsDeleteModalOpen}
				deleteItem={deleteItemModal}
				isLoadingDeleted={isLoadingDeleted}
				onDelete={(id: string) => deleteEmbed(id)}
			/> */}
			<GenericModal
				isOpen={isDeleteModalOpen}
				config={modalConfigs.deleteEmbed}
				items={deleteItemModal}
				isLoading={isLoadingDeleted}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={(id: any) => deleteEmbed(id)}
			/>
			<Page container='fluid' className='embed pt-2'>
				{embedList.length > 0 ? (
					<div className='row h-100'>
						<div className='col embed-container-left'>
							<Card stretch className='rounded-4'>
								<CardHeader>
									<CardLabel>
										<CardTitle tag='h4' className='h4'>
											Embeds{' '}
											<span className='text-gray-600 fw-light fs-5'>
												({embedList.length})
											</span>
										</CardTitle>
									</CardLabel>
									<CardActions>
										<Tooltips
											className='mb-2'
											placement='top'
											title='Download CSV'>
											<Button
												icon={downloadingCsv ? '' : 'Download'}
												color='primary'
												isLight
												onClick={handleCsvDownload}
												isDisable={downloadingCsv}>
												{downloadingCsv && <Spinner isSmall />}
											</Button>
										</Tooltips>
										<Button
											icon='Add'
											color='primary'
											isLight
											isDisable={!hasPermission('onsite', 'create')}
											tag='a'
											to={generatePath(
												dashboardPagesMenu.grow.subMenu.preview.path,
												{ type: 'new' },
											)}
											// to='/grow/on-site/embed/preview?type=new'
										>
											New
										</Button>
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
											placeholder='Search by Embed Name'
										/>
									</InputGroup>
									<AnalyticsCard
										selectedEmbed={selectedEmbed}
										setSelectedEmbed={setSelectedEmbed}
									/>
									{filteredEmbedList.length === 0 ? (
										<p>No embeds match your search.</p>
									) : (
										<div>
											{filteredEmbedList?.map((embed: any) => (
												<EmbedCard
													embed={embed}
													selectedEmbed={selectedEmbed}
													setSelectedEmbed={setSelectedEmbed}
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
										dashboardID='grow-on-site'
										urlParams={
											selectedEmbed === '0'
												? {
														brand_id:
															useOptionsStore?.getState()?.brand
																?.brand_id,
													}
												: { embed_id: selectedEmbed }
										}
										supersetID={process.env.NEXT_PUBLIC_EMBED_SUPERSET_ID}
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
								title='There are no embed!'
								subTitle='All available embeds will appear here.'
								action={{
									label: 'Add Embed',
									props: {
										icon: 'Add',
										tag: 'a',
										to: '/grow/on-site/embed/preview?type=new',
										isLight: true,
										isDisable: !hasPermission('onsite', 'create'),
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
				<title>Embed List</title>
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
