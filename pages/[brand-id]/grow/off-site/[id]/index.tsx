import { NextPage } from 'next';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Customize from '@common/partial/AdCreative/Customize';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import { getAdCreativeDetailAPI } from '@lib/api/adCreative';
import { dashboardPagesMenu } from '../../../../../menu';

const Id: NextPage = () => {
	const router = useBrandRouter();
	const [selectedDetails, setSelectedDetails] = useState();

	const fetchAdCreativePostsAPI = (id: string) => {
		const payload: any = {
			id,
		};
		getAdCreativeDetailAPI(payload)
			.then((res: any) => {
				setSelectedDetails(res.data);
			})
			.catch((err: any) => {
				console.log('Error fetching posts:', err);
			});
	};

	// useEffect(() => {
	// 	if (!router.isReady) return;
	// 	// @ts-ignore
	// 	fetchAdCreativePostsAPI(router.query?.id);
	// }, [router]);

	useEffect(() => {
		if (!router.isReady) return;

		const id = router.query?.id;

		if (!id || typeof id !== 'string') return;

		fetchAdCreativePostsAPI(id);
	}, [router.isReady, router.query?.id]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.offSite.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.offSite.text,
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.offSite.path,
								),
							},
							{ title: 'Edit', to: '' },
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<Customize selectedDetail={selectedDetails} kind='update' />
			</Page>
		</PageWrapper>
	);
};

export default Id;
