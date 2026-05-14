import React, { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { useBrandRouter } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import EditRole from '@common/partial/UserManagement/EditRole';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { id } = router.query;

	const [role, setRole] = useState('');

	if (typeof id !== 'string') {
		return null;
	}

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.settings.subMenu.managePermissions.text}</title>
			</Head>
			<SubHeader className='mt-2'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: 'User Role',
								to: router.generatePath(
									dashboardPagesMenu.settings.subMenu.manageUserRoles.path,
								),
							},
							{ title: role, to: '' },
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<EditRole roleId={id} onSetRoleName={setRole} />
			</Page>
		</PageWrapper>
	);
};

export default Index;
