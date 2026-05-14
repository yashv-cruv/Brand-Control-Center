import { NextPage } from 'next';
import { useState } from 'react';
import { capitalize } from 'lodash';
import Link from 'next/link';
import Head from 'next/head';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { useQuestStore } from '@common/partial/Quest/store';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import { createQuest, updateQuest } from '@lib/api/quest';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { priceFormat } from '../../../../../../helpers/helpers';
import { dashboardPagesMenu } from '../../../../../../menu';
import CreateQuestLayout from '../Layout';

interface CustomCardProps {
	heading: string;
	subHeading: string;
	description?: string | React.ReactElement;
	editPath: keyof typeof dashboardPagesMenu.grow.subMenu.quests.createSteps;
}

const CustomCard = ({ heading, subHeading, description, editPath }: CustomCardProps) => {
	const router = useBrandRouter();

	const getLink = () => {
		return `${router.asPath
			.split('/')
			.slice(0, -1)
			.join('/')}/${dashboardPagesMenu.grow.subMenu.quests.createSteps[editPath].path
			.split('/')
			.pop()}`;
	};

	return (
		<div className='shadow-none border rounded-4 p-3'>
			<div>
				<div className='d-flex justify-content-between align-items-start mb-3'>
					<span className='mb-0 fs-18px fw-semibold'>{heading}</span>
				</div>
				<span className='mb-2 fs-16px fw-semibold'>{subHeading}</span>
				<div className='d-flex justify-content-between align-items-center pt-1'>
					<p className='text-muted mb-0 fw-normal fs-14px'>{description}</p>
				</div>
				<div className='d-flex mt-3 justify-content-end fw-semibold fs-14px'>
					<Link href={getLink()} className='text-primary text-decoration-none'>
						Edit
					</Link>
				</div>
			</div>
		</div>
	);
};

const Index: NextPage = () => {
	const { track } = useRudderEvents();

	const router = useBrandRouter();

	const isEdit = router.asPath.includes('edit');
	const questStoreData = useQuestStore((state) => state[isEdit ? 'editQuest' : 'createQuest']);
	const clearQuest = useQuestStore(
		(state) => state[isEdit ? 'clearEditQuest' : 'clearCreateQuest'],
	);

	const [questCreating, setQuestCreating] = useState(false);
	const [drafting, setDrafting] = useState(false);

	const handleSubmit = async (isDraft: boolean = false) => {
		try {
			const payload = {
				objective: questStoreData?.objective,
				type: 'QUEST',
				reward_type: 'CASH',
				total_budget: questStoreData?.totalBudget,
				earning_type: questStoreData?.earningType.toUpperCase(),
				max_earnings: questStoreData?.maxEarnings,
				title: questStoreData?.title,
				image: questStoreData?.tileImage,
				description: questStoreData?.description ?? null,
				tasks: questStoreData?.requirements.map((requirement) => {
					return {
						action: requirement.action,
						times: requirement.times,
						title: requirement.title,
						entity: requirement.entity,
					};
				}),
				start_date: questStoreData?.startDate,
				end_date: questStoreData?.endDate ?? null,
				isDraft,
			};

			const eventPayload = {
				objective: questStoreData?.objective,
				image: questStoreData?.tileImage,
				title: questStoreData?.title,
				description: questStoreData?.description,
				start_date: questStoreData?.startDate,
				end_date: questStoreData?.endDate,
				requirements: questStoreData?.requirements.map((requirement) => {
					return {
						action: requirement.action,
						times: requirement.times,
						title: requirement.title,
						entity: requirement.entity,
					};
				}),
				totalBudget: questStoreData?.totalBudget,
				maxEarnings: questStoreData?.maxEarnings,
				mode: isDraft ? 'draft' : 'activated',
			};
			if (isDraft) {
				setDrafting(true);
				if (isEdit) {
					// send only updated fields in track event
					const updatedFields = questStoreData
						? Object.keys(payload).filter(
								(key) =>
									payload[key as keyof typeof payload] !==
									questStoreData[key as keyof typeof questStoreData],
							)
						: [];
					track('Quest Updated', { ...eventPayload, updatedFields });

					await updateQuest(questStoreData?.id as string, payload);
				} else {
					track('Quest Added', eventPayload);
					await createQuest(payload);
				}
			} else {
				track('Quest Added', eventPayload);
				setQuestCreating(true);
				await createQuest(payload);
			}
			await router.push(dashboardPagesMenu.grow.subMenu.quests.path);
			clearQuest();
		} catch (error) {
			showNotification('Error!', 'Something went wrong. Please try again later.');
		} finally {
			setDrafting(false);
			setQuestCreating(false);
		}
	};
	return (
		<PageWrapper>
			<Head>
				<title>Create Quest</title>
			</Head>
			<SubHeader className='mt-4'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.quests.text,
								to: dashboardPagesMenu.grow.subMenu.quests.path,
							},
							{
								title: router.asPath.includes('edit') ? 'Edit' : 'Create',
								to: router.asPath,
							},
							{ title: 'Objective', to: '#' },
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>

			<CreateQuestLayout>
				<Card stretch>
					<CardHeader>
						<div className='fw-semibold fs-18px'>Review and activate</div>
					</CardHeader>
					<CardBody className='pt-0'>
						<div className='mb-4'>
							<p className='text-muted fs-14px fw-normal'>
								Make sure all of your quest details are correct before activating
								your program available to your customers. You can track the winners
								and activity after you publish a Quest.
							</p>
						</div>

						<div className='row g-4'>
							{/* Budget Card */}
							<div className='col-md-6'>
								<CustomCard
									heading='Budget'
									subHeading={`${
										priceFormat(questStoreData?.totalBudget || 0).split('.')[0]
									}`}
									editPath='budget-reward'
								/>
							</div>

							{/* Rewards Card */}
							<div className='col-md-6'>
								<CustomCard
									heading='Rewards'
									subHeading={`${
										priceFormat(questStoreData?.maxEarnings || 0).split('.')[0]
									} cash per customer`}
									description={`${capitalize(
										questStoreData?.earningType,
									)} value • Maximum winners: ${
										(questStoreData?.totalBudget ?? 0) /
										(questStoreData?.maxEarnings ?? 1)
									}`}
									editPath='budget-reward'
								/>
							</div>

							{/* Requirements Card */}
							<div className='col-md-6'>
								<CustomCard
									heading='Requirements'
									subHeading={`${questStoreData?.requirements.length} Milestones`}
									description={
										<ol className='ps-3 mb-0 text-muted'>
											{questStoreData?.requirements.map((requirement) => (
												<li key={requirement.title} className='mb-2'>
													<span className='text-capitalize'>
														{requirement.action}
													</span>{' '}
													{requirement.times} {requirement.title}{' '}
													{requirement.entity}
												</li>
											))}
										</ol>
									}
									editPath='requirements'
								/>
							</div>
							{/* Schedule Card */}
							<div className='col-md-6'>
								<CustomCard
									heading='Schedule'
									subHeading={`${
										questStoreData?.startDate
											? new Date(questStoreData.startDate).toLocaleDateString(
													'en-GB',
												)
											: 'No start date'
									} - ${
										questStoreData?.endDate
											? new Date(questStoreData.endDate).toLocaleDateString(
													'en-GB',
												)
											: 'No end date'
									}`}
									description={
										questStoreData?.endDate
											? ''
											: 'Quest do not expire unless total budget is exhausted.'
									}
									editPath='settings'
								/>
							</div>
						</div>
					</CardBody>
					<CardFooter className='justify-content-end align-items-center gap-3'>
						{drafting ? (
							<Button className='btn btn-light' isDisable>
								<Spinner isSmall /> Drafting...
							</Button>
						) : (
							<Button
								isDisable={drafting || questCreating}
								color='primary'
								isLight
								onClick={() => handleSubmit(true)}>
								Save as draft
							</Button>
						)}
						{questCreating ? (
							<Button className='btn btn-primary' isDisable>
								<Spinner isSmall /> Activating...
							</Button>
						) : (
							<Button
								isDisable={drafting || questCreating}
								color='primary'
								onClick={() => handleSubmit(false)}>
								Activate
							</Button>
						)}
					</CardFooter>
				</Card>
			</CreateQuestLayout>
		</PageWrapper>
	);
};

export default Index;
