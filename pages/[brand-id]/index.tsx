import React, { useCallback, useState } from 'react';
import Head from 'next/head';
import type { NextPage } from 'next';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader from '@layout/SubHeader/SubHeader';
import { useOptionsStore } from '@providers/store';
import WelcomeOnboard from '@common/partial/OnboardSteps/WelcomeOnboard';
import Spinner from '@components/bootstrap/Spinner';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { DESKTOP_TABS } from '@common/partial/OnboardSteps/OnboardingSidebar/helper';
import { validateStepsCompletion } from '@common/function/validation/stepCompletion';
import OnBoardComponents from '@common/partial/OnboardSteps';
import { OnboardingSidebar } from '@common/partial/OnboardSteps/OnboardingSidebar';
import { dashboardPagesMenu } from '../../menu';

const Index: NextPage = () => {
	const { permissions, brandInfo } = useOptionsStore();

	const [activeTab, setActiveTab] = useState<string>('');
	const [activeGroup, setActiveGroup] = useState<string>('');
	// const [isModalOpen, setIsModalOpen] = useState(false); // diabled operator as of now

	const isOnboarded = validateStepsCompletion(
		brandInfo?.completed_onboarding_steps,
		brandInfo?.type,
	);

	const isRmnBrand =
		['1M - 5M', '5M - 10M', 'More than 10M'].includes(brandInfo?.traffic) &&
		brandInfo?.type === 1;

	const DesktopTabs = useCallback(() => {
		const filteredOnboardTabs = DESKTOP_TABS.reduce((acc: any[], group: any) => {
			// Filter tabs within the group based on the 'view' permission
			// If a tab has multiple permissionIds, ensure all of them have view access.
			const filteredTabs = group.tabs.filter((tab: any) => {
				const permissionIds = Array.isArray(tab.permissionId)
					? tab.permissionId
					: [tab.permissionId];
				return permissionIds.every((id: string) => permissions[id]?.view);
			});

			// If there are any tabs left after filtering, push the group with the filtered tabs into the accumulator
			if (filteredTabs.length > 0) {
				acc.push({ ...group, tabs: filteredTabs });
			}

			return acc;
		}, []);

		if (filteredOnboardTabs.length > 0 && !activeGroup && !activeTab) {
			const firstGroup = filteredOnboardTabs[0];
			const firstTab = firstGroup.tabs[0];

			// Set active group and tab
			setActiveGroup(firstGroup.id);
			setActiveTab(firstTab.tabID);
		}

		return filteredOnboardTabs;
	}, [setActiveGroup, setActiveTab, activeGroup, activeTab, permissions]);

	if (!brandInfo) {
		return (
			<div className='d-flex align-items-center justify-content-center h-100 w-100'>
				<Spinner color='primary' />
			</div>
		);
	}

	return (
		<>
			{/* <AgreementPreviewModal
				isOpen={isAgreementOpen}
				setIsOpen={setIsAgreementOpen}
				status='pending'
			/> */}
			<PageWrapper>
				<Head>
					<title>{dashboardPagesMenu.build.text}</title>
					<meta
						name='viewport'
						content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
					/>
					<meta name='description' content='' key='desc' />
				</Head>
				{!isOnboarded ? (
					<SubHeader className='mt-3'>
						<h5 className='mb-0 fw-semibold'>Getting Started</h5>
						<div className='col-auto position-absolute end-0'>
							<TopNavRightSideComponent />
						</div>
					</SubHeader>
				) : (
					<div />
				)}

				{isOnboarded ? (
					<Page container='fluid'>
						<WelcomeOnboard />
					</Page>
				) : (
					<Page className='onboard position-relative' container='fluid'>
						<div className='row h-100'>
							<OnboardingSidebar
								activeStep={activeTab}
								setActiveStep={setActiveTab}
								expandedSections={activeGroup}
								setExpandedSections={setActiveGroup}
								disabledTab={!isRmnBrand}
								Tabs={DesktopTabs()}
							/>

							<div className='col-12 col-md-9 pb-4'>
								<OnBoardComponents
									activeTab={activeTab}
									onActiveGroup={(step: string) => setActiveGroup(step)}
									onActiveTab={(step: string) => setActiveTab(step)}
									tabs={DesktopTabs()}
								/>
							</div>
						</div>
					</Page>
				)}
			</PageWrapper>
		</>
	);
};

export default Index;
