import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import Card, { CardBody } from '@components/bootstrap/Card';
import CreateAvatar from '@assets/img/create_avatar.png';
import { getAvatarDataAPI } from '@lib/api/avatar';
import showNotification from '@components/extras/showNotification';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import { PaginationConfigTypeAvatar } from '@type/pages/avatar-type';
import Spinner from '@components/bootstrap/Spinner';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import AvatarCardLayout from '../../../../common/partial/Manage/Avatar/AvatarCardLayout';

const Index: NextPage = () => {
	const { track } = useRudderEvents();
	const brandId = useOptionsStore.getState().brand?.brand_id;
	const [paginationConfig, setPaginationConfig] = useState<PaginationConfigTypeAvatar>({
		brand_id: brandId,
		filter: 'active',
		page: 0,
		limit: 8,
	});
	const [isLoading, setIsLoading] = useState(false);
	const [isNotificationClosed, setIsNotificationClosed] = useState(false);
	const views = [
		{ label: 'Active Avatars', filter: 'active' },
		{ label: 'My Avatars', filter: 'mine' },
		{ label: 'Avatar Library', filter: 'library' },
	];
	const {
		setExistingAvatarDetails,
		setAvatarAudioDetails,
		setAvatarImageDetails,
		setAvatarListData,
		avatarListData,
		addAvatars,
	} = useManageAvatarStore();
	const [hasMore, setHasMore] = useState(true);
	const observer = useRef<IntersectionObserver | null>(null);

	const lastAvatarElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					setPaginationConfig({
						...paginationConfig,
						page: paginationConfig.page + 1,
					});
				}
			});
			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore, paginationConfig, setPaginationConfig],
	);

	const getAvatarList = useCallback(
		(config: PaginationConfigTypeAvatar) => {
			setIsLoading(true);
			getAvatarDataAPI(config)
				.then((res) => {
					if (config.page === 0) {
						setAvatarListData({
							...res.data,
							filter: config.filter,
						});
					} else {
						addAvatars(res.data.avatars);
					}

					setHasMore(config.limit === res.data.avatars.length);
				})
				.catch((err) => {
					setAvatarListData({ avatars: [], filter: config.filter });
					const errorCode = err.response?.data?.code;
					if (errorCode === '1003') {
						showNotification('Oops, something went wrong!', 'No Avatar Found');
					}
				})
				.finally(() => setIsLoading(false));
		},
		[setAvatarListData, addAvatars],
	);

	const getAvatarCount = (filter: string) => {
		switch (filter) {
			case 'active':
				return avatarListData.active_avatars_count;
			case 'mine':
				return avatarListData.my_avatars_count;
			case 'library':
				return avatarListData.library_avatars_count;
			default:
				return 0;
		}
	};

	const handleCreateAvatar = () => {
		setExistingAvatarDetails(null);
		setAvatarAudioDetails(null);
		setAvatarImageDetails(null);
		track('CreateAvatarClicked', {});
	};

	useEffect(() => {
		getAvatarList(paginationConfig);
	}, [paginationConfig, getAvatarList]);

	return (
		<PageWrapper>
			<Head>
				<title>Avatar</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<SubHeader className='rounded'>
				<SubHeaderLeft className='button-tabs'>
					{views.map((view) => {
						const count = getAvatarCount(view.filter);
						return (
							<Button
								key={view.label}
								type='button'
								color='primary'
								isLight={paginationConfig.filter !== view.filter}
								isActive={paginationConfig.filter === view.filter}
								onClick={() => {
									setPaginationConfig((prevConfig) => ({
										...prevConfig,
										filter: view.filter,
										page: 0,
									}));
								}}>
								{`${view.label} ${count > 0 ? `(${count})` : ''}`}
							</Button>
						);
					})}
				</SubHeaderLeft>
				{avatarListData.avatars.length > 0 && (
					<SubHeaderRight>
						<Button
							type='button'
							color='primary'
							icon='add'
							isLight
							tag='a'
							// Todo: Add this routes to menu.ts
							to='/manage/avatar/newavatar'
							onClick={handleCreateAvatar}>
							Create Avatar
						</Button>
					</SubHeaderRight>
				)}
			</SubHeader>
			<Page container='fluid'>
				<Card stretch className='p-0 shadow-none rounded-0 bg-transparent'>
					<CardBody isScrollable className='py-0 px-2 bg-transparent'>
						{isLoading && paginationConfig.page === 0 ? (
							<div className='h-100 d-flex justify-content-center align-items-center'>
								<Spinner color='primary' />
							</div>
						) : (
							<div>
								{avatarListData.processing_avatars_name.length !== 0 && (
									<Alert
										className='text-black'
										color='warning'
										isLight
										borderWidth={0}>
										<div className='row w-100'>
											<div className='col-auto d-flex align-items-center'>
												<Icon
													icon='AutoFixHigh'
													size='3x'
													color='warning'
												/>
											</div>
											<div className='col'>
												<p className='fw-semibold fs-6 m-0'>
													The process of creating your avatar{' '}
													{avatarListData.processing_avatars_name
														.map((name) => name)
														.join(', ')}{' '}
													is in progress.
												</p>
												<p className='m-0 small'>
													Please come back in a few hours.
												</p>
											</div>
										</div>
									</Alert>
								)}

								{!isNotificationClosed &&
									avatarListData.failed_avatars_name.length !== 0 && (
										<Alert
											className='text-black'
											color='danger'
											isLight
											borderWidth={0}>
											<div className='row w-100 m-0'>
												<div className='col-auto d-flex align-items-center'>
													<Icon icon='info' size='2x' color='danger' />
												</div>
												<div className='col p-0 d-flex align-items-center w-100 justify-content-between'>
													<p className='m-0'>
														The avatar creation of{' '}
														{avatarListData.failed_avatars_name
															.map((name) => name)
															.join(', ')}{' '}
														failed. Please try again.
													</p>
													<Icon
														icon='Close'
														size='2x'
														className='text-gray-600 cursor-pointer'
														onClick={() => {
															setIsNotificationClosed(true);
														}}
													/>
												</div>
											</div>
										</Alert>
									)}

								{avatarListData.avatars.length === 0 ? (
									<Card className='rounded-3 p-4'>
										<div className='d-flex gap-4 align-items-center'>
											<img
												src={CreateAvatar}
												style={{
													height: '186px',
												}}
												alt='CreateAvatar'
											/>
											<div>
												<p className='text-gray-900 fs-20px fw-semibold'>
													Create your avatar in few minutes
												</p>
												<h5 className='fw-normal text-gray-700'>
													Build a digital twin of real humans with fixed
													background using your own footage
												</h5>
												<Button
													type='button'
													color='primary'
													icon='add'
													isLight
													className='mt-4'
													tag='a'
													// Todo: Add this routes to menu.ts
													to='/manage/avatar/newavatar'
													onClick={handleCreateAvatar}>
													Create Avatar
												</Button>
											</div>
										</div>
									</Card>
								) : (
									<AvatarCardLayout
										avatarList={avatarListData.avatars}
										paginationConfig={paginationConfig}
										lastAvatarElementRef={lastAvatarElementRef}
									/>
								)}
							</div>
						)}
						{isLoading && paginationConfig.page !== 0 && (
							<div className='text-center'>
								<div className='mt-5'>
									<Spinner color='primary' />
								</div>
							</div>
						)}
					</CardBody>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
