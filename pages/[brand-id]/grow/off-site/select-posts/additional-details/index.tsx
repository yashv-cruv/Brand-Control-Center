import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { useBrandRouter } from '@hooks/useBrandRouter';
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
import Spinner from '@components/bootstrap/Spinner';
import AdditionalDetailsTable from '@common/partial/AdCreative/AdditionalDetails/AdditionalDetailsTable';
import { useAdCreativeStore } from '@common/partial/AdCreative/store';
import { VideoPostType } from '@common/partial/AdCreative/type';
import { postAdCreativeAPI } from '@lib/api/adCreative';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../../menu';

interface FormValues {
	posts: VideoPostType[];
}

const Index: NextPage = () => {
	const { track } = useRudderEvents();
	const router = useBrandRouter();
	const { setAdditionalDetails, selectedPost } = useAdCreativeStore();
	const [isLoading, setIsLoading] = useState(false);

	const formik = useFormik<FormValues>({
		initialValues: {
			posts: selectedPost.map((post) => ({
				video_id: post.videoId || '',
				video_thumbnail_url: post.videoThumbnailUrl || '',
				video_url: post.videoUrl || '',
				cta: {
					text: post?.cta?.text || '',
					link: post?.cta?.link || '',
					ad_copy: post?.cta?.ad_copy || '',
					show_url_meta: post?.cta?.show_url_meta || false,
					hashtags: post?.cta?.hashtags || '',
					pixel_url: post?.cta?.pixel_url || '',
				},
				config: {
					size_mode: 'fit-to-height',
				},
			})),
		},
		validationSchema: Yup.object({
			posts: Yup.array().of(
				Yup.object({
					cta: Yup.object({
						text: Yup.string()
							.max(24, 'Text cannot exceed 24 characters')
							.matches(/\S/, ' '),
						link: Yup.string().url('Invalid URL format').matches(/\S/, ' '),
						ad_copy: Yup.string()
							.max(60, 'Ad Copy cannot exceed 60 characters')
							.matches(/\S/, ' '),
						show_url_meta: Yup.boolean(),
						hashtags: Yup.string()
							.matches(/\S/, ' ')
							.test(
								'max-3-hashtags',
								'You can only use up to 3 hashtags',
								function (value) {
									const hashtags = value?.match(/#[\w]+/g) || [];
									return hashtags.length <= 3;
								},
							),
						pixel_url: Yup.string().url('Invalid URL format').matches(/\S/, ' '),
					}),
					config: Yup.object({
						size_mode: Yup.string(),
					}),
					video_url: Yup.string(),
					video_thumbnail_url: Yup.string(),
				}),
			),
		}),
		validateOnBlur: true,
		validateOnChange: true,
		onSubmit: (values) => {
			const modifiedPosts = values.posts.map(
				({ video_url, video_thumbnail_url, ...rest }) => {
					const cleanedData = {
						...rest,
						cta: Object.fromEntries(
							Object.entries(rest.cta).filter(
								// eslint-disable-next-line @typescript-eslint/no-unused-vars
								([_, value]) => value !== '' && value !== null,
							),
						),
					};
					return cleanedData;
				},
			);
			setAdditionalDetails(modifiedPosts);

			const payload = {
				name: 'Ad 1',
				status: 'activate',
				delay: 3,
				disable_profile_redirect: true,
				enable_engagement_tools: true,
				auto_swipe: true,
				videos: modifiedPosts,
			};
			setIsLoading(true);
			postAdCreativeAPI(payload)
				.then(async (res: any) => {
					if (res.code === 200) {
						const id = res?.data?.[0]?._id;
						if (id) {
							await router.push(
								`${dashboardPagesMenu.grow.subMenu.offSite.path}/${id}`,
							);
						}
					}
					track('AdCreativesAdded', {
						post_count: payload.videos.length,
						post_title: payload.name,
						videos_details: payload.videos,
					});
				})
				.catch((error) => {
					console.log('error', error);
				})
				.finally(() => setIsLoading(false));
		},
	});

	useEffect(() => {
		if (selectedPost.length === 0) {
			router.push(dashboardPagesMenu.grow.subMenu.offSite.path);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.additionalDetails.text}</title>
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
								title: dashboardPagesMenu.grow.subMenu.selectPosts.text,
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.selectPosts.path,
								),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.additionalDetails.text,
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.additionalDetails.path,
								),
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<Card className='h-100 shadow-lg'>
					<CardHeader>
						<CardLabel>
							<CardTitle className='fw-semibold'>Additional Details</CardTitle>
						</CardLabel>
					</CardHeader>
					<CardBody isScrollable className='py-0'>
						<AdditionalDetailsTable formik={formik} />
					</CardBody>
					<CardFooter>
						<CardFooterRight>
							<Button
								type='button'
								color='primary'
								isLink
								className='px-3'
								tag='a'
								to={router.generatePath(
									dashboardPagesMenu.grow.subMenu.offSite.path,
								)}>
								Cancel
							</Button>
							<Button
								type='button'
								color='primary'
								className='px-3'
								isDisable={!formik.isValid}
								onClick={formik.handleSubmit}>
								{isLoading && <Spinner isSmall className='me-2' />}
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
