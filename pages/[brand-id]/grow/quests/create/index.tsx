import { NextPage } from 'next';
import { useEffect } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	useEffect(() => {
		if (!router.isReady) return;

		router.replace(dashboardPagesMenu.grow.subMenu.quests.createSteps.objective.path);
	}, [router]);

	return null;
};

export default Index;
