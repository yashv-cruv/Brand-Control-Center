import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { debounce } from 'lodash';
import { generatePath } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import Spinner from '@components/bootstrap/Spinner';
import { useAdCreativeStore } from '@common/partial/AdCreative/store';
import FilterPost from '@common/partial/AdCreative/SelectPost/filter';
import PostCard from '@common/partial/AdCreative/SelectPost/card';
import { TCommunityItems, TPostItems } from '@common/partial/AdCreative/type';
import { getAdCreativePostsAPI } from '@lib/api/adCreative';
import { getCommunitiesAPI } from '@lib/api/onbordingstep';
import { getLoopsAPI } from '@lib/api/manage';
import NoResultsState from '@common/partial/CommonNoResult';
import EmptyState from '@common/partial/CommonEmptyState';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { dashboardPagesMenu } from '../../../../../menu';

const Index: NextPage = () => {
	const { setSelectedPost, selectedPost } = useAdCreativeStore();
	const [communities, setCommunities] = useState([]);
	const [loops, setLoops] = useState<any>([]);
	const [postItems, setPostItems] = useState([]);

	const newCommunityArray = useMemo(
		() => communities.filter((item: any) => item.checked).map((item: any) => item.communityId),
		[communities],
	);

	const newLoopsArray = useMemo(
		() => loops.filter((item: any) => item.checked).map((item: any) => item.loopId),
		[loops],
	);

	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
	const [page, setPage] = useState(1);
	const [isFetching, setIsFetching] = useState(false);
	const [numberOfData, setNumberOfData] = useState(null);
	const scrollRef = useRef<HTMLDivElement | null>(null);

	const fetchAdCreativePostsAPI = (
		newCommunity?: any,
		newLoops?: any,
		pages = 1,
		querySearch = '',
	) => {
		const payload: any = {
			page: pages,
			limit: 10,
		};

		// Use the debounced search query
		if (debouncedSearchQuery.length >= 3) {
			payload.query_string = querySearch;
		}

		if (newCommunity?.length > 0) {
			payload.community_ids = newCommunity;
		}
		if (newLoops?.length > 0) {
			payload.loop_ids = newLoops;
		}

		getAdCreativePostsAPI(payload)
			.then((res: any) => {
				const items = res.data.posts.map((item: TPostItems) => ({
					videoId: item.video_id,
					communityDp: item.community.dp,
					descriptionText: item.description_text,
					communityName: item.community.name,
					handle: item.community.handle,
					groupName: item.group.name,
					videoThumbnailUrl: item.video_thumbnail_url,
					videoUrl: item.video_url,
					checkedStatus: false,
				}));

				// Append new items to the existing state
				// @ts-ignore
				setPostItems((prevItems) => (pages === 1 ? items : [...prevItems, ...items]));
				setNumberOfData(res?.data?.no_of_data);
			})
			.catch((err: any) => {
				console.log('Error fetching posts:', err);
			})
			.finally(() => setIsFetching(false));
	};

	// Debounce the search query update
	const handleSearchChange = debounce((value) => {
		setDebouncedSearchQuery(value);
		if (value.length >= 3) {
			setPage(1);
		}
	}, 500);

	useEffect(() => {
		handleSearchChange(searchQuery);
		// Cleanup debounce when component unmounts
		if (searchQuery === '') {
			fetchAdCreativePostsAPI(undefined, undefined, 1, '');
		}
		return () => handleSearchChange.cancel();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchQuery]);

	useEffect(() => {
		// Reset the page to 1 if new community or loop filters are applied
		if (newCommunityArray.length > 0 || newLoopsArray.length > 0) {
			setPage(1);
		}
	}, [newCommunityArray, newLoopsArray]);

	useEffect(() => {
		if (page === 1) {
			// Fetch data from the first page when resetting search or initial load
			setIsFetching(true);
			fetchAdCreativePostsAPI(newCommunityArray, newLoopsArray, page, debouncedSearchQuery);
		} else if (page > 1) {
			// Fetch next page data when scrolling
			fetchAdCreativePostsAPI(newCommunityArray, newLoopsArray, page, debouncedSearchQuery);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [newCommunityArray.length > 0, newLoopsArray.length > 0, page, debouncedSearchQuery]);

	// handle pagination on scroll
	useEffect(() => {
		const handleScroll = () => {
			if (scrollRef.current && numberOfData !== 0) {
				const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
				if (scrollTop + clientHeight >= scrollHeight - 5) {
					setPage((prevPage) => prevPage + 1);
				}
			}
		};

		const cardBody = scrollRef.current;
		if (cardBody) {
			// @ts-ignore
			cardBody.addEventListener('scroll', handleScroll);
		}
		// Cleanup on unmount
		return () => {
			if (cardBody) {
				// @ts-ignore
				cardBody.removeEventListener('scroll', handleScroll);
			}
		};
	}, [isFetching, numberOfData]);

	const [currentPage, setCurrentPage] = useState(1);
	const [isFetchingCommunity, setIsFetchingCommunity] = useState(false);
	const [hasMoreCommunity, setHasMoreCommunity] = useState(true);
	const fetchCommunities = async (pages = 1, querySearch = '') => {
		const payload: any = {
			page_no: pages,
			limit: 10,
			...(querySearch && { query_string: querySearch }),
			search_columns: ['community_name'],
		};
		setIsFetchingCommunity(true);
		setHasMoreCommunity(true);
		getCommunitiesAPI(payload)
			.then((res: any) => {
				const items = res.data.communities.map((item: TCommunityItems) => ({
					communityId: item.community_id,
					name: item.name,
					checked: false,
					dp: item.dp,
				}));
				// setCommunities(items);
				setCommunities((prevItems) => (pages === 1 ? items : [...prevItems, ...items]));
				if (res?.data?.no_of_data === 0) {
					setHasMoreCommunity(false);
				}
			})
			.catch((error: any) => {
				console.error('GET COMMUNITIES ERROR::', error);
			})
			.finally(() => setIsFetchingCommunity(false));
	};

	const fetchLoops = (cId: string) => {
		// eslint-disable-next-line no-restricted-globals
		const payload = {
			page_no: 1,
			limit: 10,
			community_ids: [cId],
			requires_at_least_one_video: true,
		};
		getLoopsAPI(payload)
			.then((res: any) => {
				const newItems = res.data.loops.map((item: any) => ({
					loopId: item.chat_id,
					name: item.name,
					checked: false,
					communityId: cId,
				}));
				setLoops((prevLoops: any) => [...prevLoops, ...newItems]);
			})
			.catch((error: any) => {
				console.error('GET COMMUNITIES ERROR::', error);
			});
	};

	useEffect(() => {
		fetchCommunities(currentPage);
	}, [currentPage]);

	useEffect(() => {
		fetchCommunities();
		setPostItems([]);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const filteredLoops = loops
		.filter((loop: any) => {
			// Find the corresponding community with the same communityId as the loop
			const matchingCommunity = communities.find(
				(community: any) => community.communityId === loop.communityId && community.checked,
			);

			// Return true if a matching community is found and it's checked
			return !!matchingCommunity;
		})
		.filter(
			(loop: any, index: any, self: any) =>
				// Check if the loopId has already appeared in the filtered array
				index === self.findIndex((item: any) => item.loopId === loop.loopId),
		);

	const newLoopsArray1 = useMemo(
		() => filteredLoops.filter((item: any) => item.checked).map((item: any) => item.loopId),
		[filteredLoops],
	);

	// number of count for filter
	const filterApplied = [...newCommunityArray, ...newLoopsArray1];

	// handle Selection limit modal
	const [isModalOpen, setIsModalOpen] = useState(false);
	useEffect(() => {
		if (selectedPost.length > 10) {
			setIsModalOpen(true);
		}
	}, [selectedPost]);

	// @ts-ignore
	const getNoResultsContent = (filter, search, post) => {
		if (filter.length > 0) {
			return <NoResultsState iconSize='3x' title='Please try different filters' />;
		}

		if (search.length > 0) {
			return (
				<NoResultsState
					iconSize='3x'
					title={`No results for “${search}”`}
					subTitle='Try searching something else'
				/>
			);
		}

		if (post.length === 0) {
			return (
				<EmptyState
					iconName='Vibration'
					title='All good!'
					subTitle='Nothing is reported yet.'
					containerClassName='w-100'
				/>
			);
		}

		return null;
	};

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.selectPosts.text}</title>
			</Head>
			<SubHeader className='mt-4'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.offSite.text,
								to: generatePath(dashboardPagesMenu.grow.subMenu.offSite.path),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.selectPosts.text,
								to: generatePath(dashboardPagesMenu.grow.subMenu.selectPosts.path),
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<GenericModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				config={modalConfigs.limitSelectPost}
			/>
			<Page container='fluid' className='pt-0'>
				<Card className='h-100 overflow-hidden mt-4 shadow-lg rounded-1'>
					<CardHeader borderSize={1} className='border-0'>
						<CardLabel>
							<CardTitle className='fw-medium h5 fw-semibold'>
								Select posts for your ad creatives
							</CardTitle>
							<FormGroup className='mt-3 d-flex'>
								<InputGroup>
									<InputGroupText className='py-0'>
										<Icon
											className='text-black-50 fs-3'
											icon='Search'
											forceFamily='material'
										/>
									</InputGroupText>
									<Input
										id='searchInput'
										placeholder='Search keywords'
										aria-label='Search'
										aria-describedby='addon1'
										value={searchQuery}
										onChange={(e: any) => setSearchQuery(e.target.value)}
										style={{
											minWidth: '300px',
										}}
									/>
								</InputGroup>

								<Button className='border-0 p-0 flex-shrink-0 ms-3'>
									<Dropdown className='filter-box'>
										<DropdownToggle hasIcon={false}>
											<Button
												color='primary'
												isLight
												className='border-radius-9 padding-left-8 padding-right-8 px-3'>
												<Icon icon='FilterAlt' size='lg' />{' '}
												{filterApplied.length > 0 && filterApplied.length}{' '}
												Filter {filterApplied.length > 0 && 'applied'}
											</Button>
										</DropdownToggle>
										<DropdownMenu className='py-2'>
											<FilterPost
												communityList={communities}
												loopList={filteredLoops}
												onSelectedCommunity={(id) => {
													fetchLoops(id);
													setCommunities((prevList: any) =>
														prevList.map((item: any) =>
															item.communityId === id
																? {
																		...item,
																		checked: !item.checked,
																	}
																: item,
														),
													);
												}}
												onSelectedLoops={(id) => {
													setLoops((prevList: any) =>
														prevList.map((item: any) =>
															item.loopId === id
																? {
																		...item,
																		checked: !item.checked,
																	}
																: item,
														),
													);
												}}
												onSearchQueryChange={(querySearch: string) =>
													fetchCommunities(1, querySearch)
												}
												// clear state
												onSetClear={() => {
													setCommunities((prevList: any) =>
														prevList.map((item: any) => ({
															...item,
															checked: false,
														})),
													);
													setLoops((prevList: any) =>
														prevList.map((item: any) => ({
															...item,
															checked: false,
														})),
													);
													fetchCommunities(1, '');
												}}
												isFetchingCommunity={isFetchingCommunity}
												hasMoreCommunity={hasMoreCommunity}
												onSetPageCommunity={setCurrentPage}
												communityLength={newCommunityArray}
												loopsLength={newLoopsArray1}
											/>
										</DropdownMenu>
									</Dropdown>
								</Button>
							</FormGroup>
						</CardLabel>
					</CardHeader>

					{isFetching ? (
						<CardBody className='align-items-center d-flex gap-3 h-100 justify-content-center flex-wrap'>
							<Spinner color='primary' />
						</CardBody>
					) : (
						<CardBody isScrollable ref={scrollRef} className='pt-0'>
							{postItems.length > 0 ? (
								<div className='post-container'>
									{postItems.map((item: any) => {
										const isSelected = selectedPost.some(
											(post) => post.videoId === item.videoId,
										);
										return (
											<div className='post-item' key={item.videoId}>
												<PostCard
													item={item}
													checked={isSelected}
													onSelectPost={() => {
														if (isSelected) {
															setSelectedPost(
																selectedPost.filter(
																	(post) =>
																		post.videoId !==
																		item.videoId,
																),
															);
														} else {
															setSelectedPost([
																...selectedPost,
																{
																	videoId: item.videoId,
																	videoThumbnailUrl:
																		item.videoThumbnailUrl,
																	videoUrl: item.videoUrl,
																},
															]);
														}
													}}
												/>
											</div>
										);
									})}
								</div>
							) : (
								<div className='d-flex flex-column align-items-center h-100'>
									{getNoResultsContent(filterApplied, searchQuery, postItems)}
								</div>
							)}
						</CardBody>
					)}

					<CardFooter className='border-top z-9'>
						<CardFooterRight>
							<Button
								type='button'
								isLink
								color='primary'
								tag='a'
								to={generatePath(dashboardPagesMenu.grow.subMenu.offSite.path)}>
								Cancel
							</Button>
							<Button
								isDisable={!selectedPost.length}
								type='button'
								color='primary'
								className='px-3'
								tag='a'
								to={generatePath(
									dashboardPagesMenu.grow.subMenu.additionalDetails.path,
								)}>
								Next
							</Button>
						</CardFooterRight>
					</CardFooter>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
