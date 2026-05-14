import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import { debounce } from 'lodash';
import { useBrandRouter } from '@hooks/useBrandRouter';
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
import Spinner from '@components/bootstrap/Spinner';
import { useAdCreativeStore } from '@common/partial/AdCreative/store';
import PostCard from '@common/partial/AdCreative/SelectPost/card';
import { SelectedPost, TPostItems, TVideo } from '@common/partial/AdCreative/type';
import NoResultsState from '@common/partial/CommonNoResult';
import { getAdCreativeDetailAPI, getAdCreativePostsAPI } from '@lib/api/adCreative';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { setSelectedPost, selectedPost } = useAdCreativeStore();
	const [postItems, setPostItems] = useState([]);
	const [postItemsInitial, setPostItemsInitial] = useState<any[]>([]);
	const [selectedVideosIds, setSelectedVideosIds] = useState([]);
	const [selectedVideos, setSelectedVideos] = useState([]);

	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
	const [page, setPage] = useState(1);
	const [isFetching, setIsFetching] = useState(false);
	const [hasMoreLoops, setHasMoreLoops] = useState(true);
	const scrollRef = useRef<HTMLDivElement | null>(null);

	const fetchAdCreativePostsAPI = (pages = 1, querySearch = '', selectedCardIdList?: any) => {
		const payload: any = {
			page: pages,
			limit: 10,
		};

		if (debouncedSearchQuery.length >= 3) {
			payload.query_string = querySearch;
		}

		if (selectedCardIdList?.length > 0) {
			payload.top_loop_video_ids = selectedCardIdList;
		}

		setHasMoreLoops(true);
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

				// set initial select videos
				setPostItemsInitial((prevItems) =>
					pages === 1 ? items : [...prevItems, ...items],
				);

				// Append new items to the existing state
				setPostItems((prevItems) => (pages === 1 ? items : [...prevItems, ...items]));
				if (res?.data?.no_of_data === 0) {
					setHasMoreLoops(false);
				}
			})
			.catch((err: any) => {
				console.log('Error fetching posts:', err);
			})
			.finally(() => setIsFetching(false)); // End loading state
	};

	// Debounce the search query update
	const handleSearchChange = debounce((value) => {
		setDebouncedSearchQuery(value);
		if (value.length >= 3) {
			setPage(1);
		}
	}, 500);

	// Scroll handler to manage pagination
	const handleScroll = () => {
		if (!scrollRef.current) return;

		const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

		// Check if scrolled to the bottom and not already fetching
		if (scrollTop + clientHeight >= scrollHeight - 5 && !isFetching && hasMoreLoops) {
			// Increment the page to trigger data fetching
			setPage((prevPage) => prevPage + 1);
		}
	};

	useEffect(() => {
		if (page === 1) {
			// Fetch data from the first page when resetting search or initial load
			setIsFetching(true);
			fetchAdCreativePostsAPI(page, debouncedSearchQuery, selectedVideosIds);
		} else if (page > 1) {
			// Fetch next page data when scrolling
			fetchAdCreativePostsAPI(page, debouncedSearchQuery, selectedVideosIds);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [page, debouncedSearchQuery, selectedVideosIds]);

	useEffect(() => {
		handleSearchChange(searchQuery);
		return () => handleSearchChange.cancel();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchQuery]);

	useEffect(() => {
		// Attach scroll event listener on component mount
		const currentRef = scrollRef.current;
		if (currentRef) {
			currentRef.addEventListener('scroll', handleScroll);
		}
		return () => {
			// Cleanup scroll event listener on component unmount
			if (currentRef) {
				currentRef.removeEventListener('scroll', handleScroll);
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isFetching]);

	// Fetch selected posts based on videoId
	const fetchSelectedPostsAPI = useCallback((videoId: string) => {
		const payload = { id: videoId };

		getAdCreativeDetailAPI(payload)
			.then((res: any) => {
				const { videos } = res.data;
				const videoIds = videos.map((post: TVideo) => post.video_id);
				setSelectedVideosIds(videoIds);
				setSelectedVideos(videos);
			})
			.catch((err: any) => {
				console.log('Error fetching posts:', err);
			});
	}, []);

	// useEffect(() => {
	// 	if (!router.isReady) return;

	// 	if (router.query?.videoId) {
	// 		// @ts-ignore
	// 		fetchSelectedPostsAPI(router.query.videoId as string);
	// 	}
	// }, [router, fetchSelectedPostsAPI]);

	useEffect(() => {
		if (!router.isReady) return;

		const videoId = router.query?.videoId;

		if (typeof videoId === 'string') {
			fetchSelectedPostsAPI(videoId);
		}
	}, [router.isReady, router.query?.videoId, fetchSelectedPostsAPI]);

	// Matching and setting selected posts
	useEffect(() => {
		if (!selectedVideos.length) return;

		const matchedItems: SelectedPost[] = postItemsInitial
			.filter((postItem) =>
				selectedVideos.some((video: TVideo) => video.video_id === postItem.videoId),
			)
			.map((postItem) => {
				const matchedVideo = selectedVideos.find(
					(video: TVideo) => video.video_id === postItem.videoId,
				);
				return {
					...postItem,
					checkedStatus: true,
					// @ts-ignore
					cta: matchedVideo?.cta,
					// @ts-ignore
					config: matchedVideo?.config,
				};
			});

		setSelectedPost(matchedItems);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [postItemsInitial, selectedVideos]);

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
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.offSite.path,
								),
							},
							{
								title: 'Edit',
								to: router.generatePath(
									`/${dashboardPagesMenu.grow.subMenu.offSite.path}/${router.query?.videoId}`,
								),
							},
							{
								title: 'Edit Post',
								to: '',
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid' className='pt-0'>
				<Card className='h-100 overflow-hidden mt-4 shadow-lg'>
					<CardHeader borderSize={1} className='border-0'>
						<CardLabel>
							<CardTitle className='fw-medium h5 fw-semibold'>
								Edit Posts for your Ad Creative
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
								<NoResultsState
									iconSize='3x'
									title={`No results for “${searchQuery}”`}
									subTitle='Try searching something else'
								/>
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
								to={router.generatePath(
									dashboardPagesMenu.grow.subMenu.offSite.path,
								)}>
								Cancel
							</Button>
							<Button
								isDisable={!selectedPost.length}
								type='button'
								color='primary'
								className='px-3'
								tag='a'
								to={router.generatePath(
									dashboardPagesMenu.grow.subMenu.editAdditionalDetails.path,
									{ videoId: router.query.videoId },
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
