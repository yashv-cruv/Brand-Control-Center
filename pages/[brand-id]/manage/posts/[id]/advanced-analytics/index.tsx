import { NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Card, { CardBody } from '@components/bootstrap/Card';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import { dashboardPagesMenu } from '../../../../../../menu';

const AnalyticsDashboard = dynamic(async () =>
	import('@common/partial/CommonAnalyticsDashboard').then((comp) => comp.default),
);

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { id, view }: any = router.query;

	return (
		<PageWrapper>
			<Head>
				<title>Advanced Analytics</title>
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: 'Posts',
								to: router.generatePath(
									dashboardPagesMenu.manage.subMenu.posts.path,
									{
										view,
									},
								),
							},
							{
								title: 'Post Details',
								to: router.generatePath(
									dashboardPagesMenu.manage.subMenu.posts.path,
									{
										view,
									},
								),
							},
							{ title: 'Post Advanced Analytics', to: '' },
						]}
						isToHome={false}
						divider='>'
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<Card stretch className='rounded-4'>
					<CardBody isScrollable className='p-3 '>
						<AnalyticsDashboard
							dashboardID='post-analytic-dashboard'
							urlParams={{ master_video_uuid: id }}
							supersetID={process.env.NEXT_PUBLIC_POST_EMBED_SUPERSET_ID}
							iframeWrapperStyles={{ height: '100%', visibility: 'hidden' }}
						/>
					</CardBody>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
