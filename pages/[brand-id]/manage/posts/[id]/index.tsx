import { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { useBrandRouter } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Spinner from '@components/bootstrap/Spinner';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import { getPostByIdAPI } from '@lib/api/post';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import PostInfo from '@common/partial/Manage/Posts/Details/PostInfo';
import PostDetails from '@common/partial/Manage/Posts/Details/PostDetails';
import PostVideoPlayer from '@common/partial/Manage/Posts/Details/PostVideoPlayer';
import Error from '@common/partial/Manage/Posts/Details/Error';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../menu';

const Id: NextPage = () => {
	const router = useBrandRouter();
	const { id, view }: any = router.query;
	const { post, setPost, setDefaultPostDetails, showCtaButton, updatePostVideoCover } =
		useManagePostsStore();
	const [isFetching, setIsFetching] = useState(true);

	const getPostDetails = (postId: string) => {
		setIsFetching(true);
		getPostByIdAPI(postId)
			.then((data: any) => {
				if (data.code === 200) {
					setPost(data.data.message);
					setDefaultPostDetails(data.data.message);
				}
			})
			.catch(() => {
				setPost(null);
				setDefaultPostDetails(null);
			})
			.finally(() => setIsFetching(false));
	};

	useEffect(() => {
		if (typeof id === 'string') {
			getPostDetails(id);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id]);

	if (isFetching) {
		return (
			<div className='h-100 w-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	if (!isFetching && !post?.post_id) {
		return <Error />;
	}

	return (
		<PageWrapper>
			<Head>
				<title>Post Details</title>
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.manage.subMenu.posts.text,
								to: router.generatePath(
									dashboardPagesMenu.manage.subMenu.posts.path,
									{ view },
								),
							},
							{ title: 'Post Details', to: '' },
						]}
						divider='>'
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<div className='row h-100'>
					<div className='col-xl-3 col-lg-4 col-md-6'>
						<PostInfo postId={id} viewType={view} />
					</div>
					<div className='col-xl-3 col-lg-4 col-md-6'>
						<PostVideoPlayer
							id={id}
							ownerDetails={post?.owner}
							mediaURL={post?.media_url ?? ''}
							thumbnailURL={post?.thumbnail_url ?? ''}
							linkouts={post?.linkouts ?? []}
							showCtaButtonDetails={showCtaButton}
							updateCover={updatePostVideoCover}
						/>
					</div>

					<div className='col-xl-6 col-lg-4 col-md-6'>
						<PostDetails
							postId={id}
							description={post?.description_data ?? ''}
							cta={{
								text: post?.linkouts[0]?.cta_text ?? '',
								link: post?.linkouts[0]?.cta_link ?? '',
							}}
							linkouts={post?.linkouts ?? []}
						/>
					</div>
				</div>
			</Page>
		</PageWrapper>
	);
};

export default Id;
