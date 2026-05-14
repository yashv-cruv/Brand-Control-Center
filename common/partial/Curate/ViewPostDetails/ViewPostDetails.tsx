import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Page from '@layout/Page/Page';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Spinner from '@components/bootstrap/Spinner';
import About from '@common/partial/Curate/ViewPostDetails/About';
import PostVideoPlayer from '@common/partial/Curate/ViewPostDetails/PostVideoPlayer';
import NotApprovedPostDetails from '@common/partial/Curate/ViewPostDetails/NotApprovedPostDetails';
import ApprovedPostDetails from '@common/partial/Curate/ViewPostDetails/ApprovedPostDetails';
import RejectedPostDetails from '@common/partial/Curate/ViewPostDetails/RejectedPostDetails';
import Error from '@common/partial/Curate/ViewPostDetails/Error';
import { generatePath } from '@hooks/useBrandRouter';
import { getCurateVideoDetails } from '@lib/api/curate-post';
import { dashboardPagesMenu } from '../../../../menu';
import { useCuratePostStore } from '../Context';

export const ViewPostDetails = () => {
	const router = useRouter();
	const { postPaginationConfig, setPostPaginationConfig, setPostDetails, postDetails } =
		useCuratePostStore();
	const [isFetching, setIsFetching] = useState(true);
	const isInternalUpdate = useRef(false);

	const getPostDetails = () => {
		setIsFetching(true);
		getCurateVideoDetails(postPaginationConfig)
			.then((data) => {
				if (data.code === 200) {
					setPostDetails(data.data);

					// Update URL to reflect the current video
					const videoUUID = data?.data?.id;
					if (videoUUID && videoUUID !== router.query.id) {
						const { id, ...restQuery } = router.query;
						router.replace(
							{
								pathname: router.pathname,
								query: {
									...restQuery,
									id: videoUUID,
									...(postPaginationConfig.view_type && {
										from_view: postPaginationConfig.view_type,
									}),
								},
							},
							undefined,
							{ shallow: true },
						);

						// Mark this as internal update only when changing video_uuid
						isInternalUpdate.current = true;
						// Update pagination config to match the new video and reset navigation flags
						setPostPaginationConfig({
							...postPaginationConfig,
							video_uuid: videoUUID,
							next_page: false,
							prev_page: false,
						});
					} else if (postPaginationConfig.next_page || postPaginationConfig.prev_page) {
						// Reset navigation flags - don't mark as internal update
						// This allows external triggers (approve/reject) to work
						setPostPaginationConfig({
							...postPaginationConfig,
							next_page: false,
							prev_page: false,
						});
					}
				}
			})
			.catch(() => {
				setPostDetails(null);
			})
			.finally(() => setIsFetching(false));
	};

	// Fetch post details when:
	// 1. video_uuid changes (initial load or URL change)
	// 2. next_page/prev_page flags are set to true (navigation, approve, reject, restore)
	useEffect(() => {
		// Skip fetch if this is an internal update (we just synced the state)
		// BUT allow fetch if there's an explicit navigation request (next_page or prev_page)
		if (
			isInternalUpdate.current &&
			!postPaginationConfig.next_page &&
			!postPaginationConfig.prev_page
		) {
			isInternalUpdate.current = false;
			return;
		}

		// Clear the internal update flag when navigation is explicitly requested
		// This ensures approve/reject/restore actions trigger a new fetch
		if (isInternalUpdate.current) {
			isInternalUpdate.current = false;
		}

		if (typeof postPaginationConfig.video_uuid === 'string') {
			getPostDetails();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		postPaginationConfig.video_uuid,
		postPaginationConfig.next_page,
		postPaginationConfig.prev_page,
	]);

	if (isFetching && !postDetails) {
		return (
			<Page container='fluid'>
				<div className='h-100 w-100 d-flex align-items-center justify-content-center'>
					<Spinner color='info' />
				</div>
			</Page>
		);
	}

	if (!isFetching && !postDetails) {
		return <Error />;
	}

	return (
		<>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.curate.subMenu.activity.text,
								to: generatePath(dashboardPagesMenu.curate.subMenu.activity.path),
							},
							{ title: 'View Post Details', to: '' },
						]}
					/>
				</SubHeaderLeft>
			</SubHeader>

			<Page container='fluid' className='pt-0'>
				{/* <ViewPostDetails /> */}
				<div className='row h-100 mt-4'>
					<div className='col-xl-3 col-lg-4 col-md-6'>
						{/* <PostInfo postId={postPaginationConfig.video_uuid} /> */}
						<About postId={postDetails?.id ?? ''} />
					</div>
					<div className='col-xl-3 col-lg-4 col-md-6'>
						<PostVideoPlayer />
					</div>

					<div className='col-xl-6 col-lg-4 col-md-6'>
						{(postDetails?.status === 'pending' ||
							postDetails?.status === 'failed') && (
							<NotApprovedPostDetails
								cta={{
									text: postDetails?.linkouts[0]?.cta_text ?? '',
									link: postDetails?.linkouts[0]?.cta_link ?? '',
								}}
								linkouts={postDetails?.linkouts ?? []}
								onRescheduleSuccess={() => {
									getPostDetails();
								}}
							/>
						)}
						{postDetails?.status === 'approved' && (
							<ApprovedPostDetails
								postId={postDetails?.id ?? ''}
								description={postDetails?.description_data ?? ''}
								cta={{
									text: postDetails?.linkouts[0]?.cta_text ?? '',
									link: postDetails?.linkouts[0]?.cta_link ?? '',
								}}
								linkouts={postDetails?.linkouts ?? []}
							/>
						)}
						{postDetails?.status === 'rejected' && <RejectedPostDetails />}
					</div>
				</div>
			</Page>
		</>
	);
};
