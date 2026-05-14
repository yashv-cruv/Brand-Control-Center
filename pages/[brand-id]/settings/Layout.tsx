import React, { useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import classNames from 'classnames';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import { useBrandRouter } from '@hooks/useBrandRouter';
import SubHeader from '@layout/SubHeader/SubHeader';
import Card from '@components/bootstrap/Card';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import { dashboardPagesMenu } from '../../../menu';

interface SettingsLayoutProps {
	children: React.ReactNode;
}

const SettingsLayout: React.FC<SettingsLayoutProps> = ({ children }) => {
	const router = useBrandRouter();
	const { permissions } = useOptionsStore();

	const getPermittedSubMenu = useCallback(
		() =>
			filterSubMenuByPermissions(
				'Settings',
				dashboardPagesMenu.settings.subMenu,
				permissions,
			),
		[permissions],
	);

	return (
		<PageWrapper isProtected>
			<Head>
				<title>{dashboardPagesMenu.settings.text}</title>
			</Head>

			<SubHeader className='mt-4 rounded-1'>
				<div className='d-flex align-items-center justify-content-between'>
					<h5 className='mb-0 fw-semibold'>{dashboardPagesMenu.settings.text}</h5>
				</div>
				<div className='col-auto position-absolute end-0'>
					<TopNavRightSideComponent />
				</div>
			</SubHeader>

			<Page className='settings' container='fluid'>
				<div className='row '>
					<div className='col-3 left-container'>
						<Card className='rounded-1 p-4'>
							{Object.values(getPermittedSubMenu())
								.filter((item) => !item?.hide)
								.map((item) => (
									<p
										key={item.id}
										className={classNames({
											active:
												router.getPathWithoutBrandId() === `/${item.path}`,
										})}>
										<Link href={router.generatePath(`/${item.path}`)}>
											{item.text}
										</Link>
									</p>
								))}
						</Card>
					</div>
					<div className='right-container'>{children}</div>
				</div>
			</Page>
		</PageWrapper>
	);
};

export default SettingsLayout;
