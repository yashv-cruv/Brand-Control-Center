import { useQuestStore } from '@common/partial/Quest/store';
import Card from '@components/bootstrap/Card';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import classNames from 'classnames';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo } from 'react';
import { dashboardPagesMenu } from '../../../../../menu';

interface CreateQuestProps {
	children: React.ReactNode;
}

const CreateQuestLayout: React.FC<CreateQuestProps> = ({ children }) => {
	const router = useRouter();
	const isEdit = router.asPath.includes('edit');
	const questStoreData = useQuestStore((state) => state[isEdit ? 'editQuest' : 'createQuest']);

	// Fix 1: Wrap steps array in useMemo
	const steps = useMemo(
		() => ['objective', 'settings', 'requirements', 'budget-reward', 'review-activate'],
		[],
	);

	// Fix 2: Memoize the base path calculation
	const basePath = useMemo(
		() => router.asPath.split('/').slice(0, -1).join('/'),
		[router.asPath],
	);

	useEffect(() => {
		if (!router.isReady) return;

		const currentPath = router.asPath.split('/').pop() || '';
		const currentStepIndex = steps.indexOf(currentPath);
		const stepsCleared = questStoreData?.stepsCleared || 0;

		if (currentStepIndex > stepsCleared) {
			router.push(`${basePath}/objective`);
		}
	}, [router, questStoreData?.stepsCleared, steps, basePath]);

	// Fix 3: Memoize the link generation function
	const getLink = useMemo(
		() => (path: string) => `${basePath}/${path.split('/').pop()}`,
		[basePath],
	);

	return (
		<PageWrapper isProtected>
			<Page className='settings' container='fluid'>
				<div className='row'>
					<div className='left-container'>
						<Card stretch className='mb-0 border-radius-16'>
							<div className='p-4 pb-0'>
								<div
									style={{
										height: '231px',
										backgroundImage: questStoreData?.tileImage
											? `url(${questStoreData.tileImage})`
											: 'none',
										backgroundSize: 'cover',
										backgroundPosition: 'center',
									}}
									className='mb-3 bg-light-100 border-radius-12'
								/>
								<div className='mb-2 fw-semibold fs-18px'>
									{questStoreData?.title || 'Quest Title'}
								</div>
								<p className='text-muted small fs-12px fw-normal'>
									{questStoreData?.description ||
										'A brief description of what this quest aims to achieve and its goals.'}
								</p>
							</div>
							<div className='p-3'>
								{Object.values(
									dashboardPagesMenu.grow.subMenu.quests.createSteps,
								).map((item) => {
									const stepIndex = steps.indexOf(
										item.path.split('/').pop() || '',
									);
									const isDisabled =
										stepIndex > (questStoreData?.stepsCleared || 0);
									const link = getLink(item.path);

									return (
										<p
											key={item.path}
											style={{
												pointerEvents: isDisabled ? 'none' : 'auto',
												opacity: isDisabled ? 0.5 : 1,
												cursor: isDisabled ? 'not-allowed' : 'pointer',
											}}
											className={classNames({
												active: router.asPath === link,
											})}>
											<Link href={link}>{item.text}</Link>
										</p>
									);
								})}
							</div>
						</Card>
					</div>
					<div className='right-container'>{children}</div>
				</div>
			</Page>
		</PageWrapper>
	);
};

export default CreateQuestLayout;
