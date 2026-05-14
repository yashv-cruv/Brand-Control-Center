import React, { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import ActivitySlider from '@common/partial/Curate/Activity/Slider';
import ActivityMatrix from '@common/partial/Curate/ActivityMatrix';
import CurateDashboard from '@common/partial/Curate/Activity/CurateDashboard';
import Spinner from '@components/bootstrap/Spinner';
import { useCurateActivity } from '@common/partial/Curate/Context/Activity';
import useCurateDashboardData from '@common/partial/Curate/Context/Activity/useCurateDashboardData';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../../menu';

type IndexProps = { status: string; view: string };

const Index: NextPage<IndexProps> = ({ status, view }: IndexProps) => {
	const router = useBrandRouter();
	const searchParams = useSearchParams();

	const { stats } = useCurateActivity();
	const { isInitialLoad, loadDashboardData, cancelOngoingLoad, resetStore } =
		useCurateDashboardData(status);

	const totalActivity = stats.reduce((sum, item) => sum + item.count, 0);

	useEffect(() => {
		if (!router.isReady) return;

		const urlView = searchParams.get('view');
		const taskId = searchParams.get('taskId');

		// If no "view" exists, set default
		if (!urlView) {
			const params = new URLSearchParams(searchParams.toString());
			params.set('view', 'grid');
			router.replace(
				`${dashboardPagesMenu.curate.subMenu.activity.path}?${params.toString()}`,
			);
		}

		// Pass task_id directly to loadDashboardData if it exists in URL
		// Use urlStatus if available, otherwise fall back to the status prop
		loadDashboardData(false, taskId || undefined);

		// eslint-disable-next-line consistent-return
		return () => {
			resetStore();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.text}</title>
			</Head>

			<Page container='fluid' className='pt-0'>
				{totalActivity !== 0 && <ActivityMatrix cancelOngoingLoad={cancelOngoingLoad} />}
				<Card stretch className='rounded-4 p-4'>
					{isInitialLoad.current && (
						<div className='d-flex align-items-center justify-content-center h-100 w-100'>
							<Spinner color='info' />
						</div>
					)}

					{/* Empty View */}
					{totalActivity === 0 && !isInitialLoad.current && <ActivitySlider />}

					{/* Curate Activity Dashboard View */}
					{totalActivity !== 0 && !isInitialLoad.current && (
						<CurateDashboard
							defaultView={view}
							sourcePage='activity'
							refetchDashboardData={async () => {
								const taskId = searchParams.get('taskId');
								await loadDashboardData(true, taskId || undefined);
							}}
						/>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

Index.getInitialProps = async ({ query }: NextPageContext) => {
	// sanitize query params to always return strings
	const status = Array.isArray(query?.status) ? query.status[0] : query?.status || 'pending';
	const view = Array.isArray(query?.view) ? query.view[0] : query?.view || 'list';
	return { status, view };
};

export default Index;
