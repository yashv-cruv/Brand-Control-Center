import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { generatePath } from '@hooks/useBrandRouter';
import Alert from '@components/bootstrap/Alert';
import Button from '@components/bootstrap/Button';
import Card, {
	CardActions,
	CardBody,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import {
	changeQuestStatus as changeQuestStatusApi,
	getQuests as getQuestsApi,
	publishQuest as publishQuestApi,
} from '@lib/api/quest';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import { dashboardPagesMenu } from '../../../../menu';

const useStyles = createUseStyles({
	pauseButton: {
		padding: '8px 12px',
		gap: '0.4rem',
	},
	cardContainer: {
		padding: '24px',
	},
});

const STATUS_COLORS: Record<string, string> = {
	Active: 'success',
	Paused: 'warning',
	Scheduled: 'info',
	Completed: 'secondary',
	Draft: 'secondary',
};

const LoaderComponent = () => (
	<Card
		stretch
		className='h-100 w-100 text-center d-flex align-items-center justify-content-center'>
		<Spinner color='primary' />
	</Card>
);

const QuestCard = ({ quest, isSelected, onClick }: any) => {
	const formatDate = (date: string) => new Date(date).toLocaleDateString('en-GB');
	return (
		<div
			className={classNames('card p-3 rounded-1 border d-flex gap-2 shadow-none mb-3', {
				'border-primary': isSelected,
			})}
			onClick={onClick}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					onClick(e);
				}
			}}
			role='button'
			tabIndex={0}>
			<div className='row'>
				<div className='col-12 col-md-4'>
					<img src={quest.image} alt='Quest' className='img-fluid rounded' />
				</div>
				<div className='col-12 col-md-8'>
					<div className='d-flex flex-column gap-2'>
						<Alert
							className={`bg-l10-${
								STATUS_COLORS[quest.status]
							} py-1 px-2 mb-1 border-${
								STATUS_COLORS[quest.status]
							}-subtle border-radius-8`}
							isLight
							borderWidth={1}
							style={{
								display: 'inline-block',
								whiteSpace: 'nowrap',
								maxWidth: 'fit-content',
							}}>
							<small className='text-gray-700 fw-normal'>{quest.status}</small>
						</Alert>
						<strong>{quest.title}</strong>
						<p className='text-muted small mb-2'>
							{formatDate(quest.start_date)} -{' '}
							{quest.end_date ? formatDate(quest.end_date) : 'No expiration date'}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

const QuestDetails = ({ quest, setQuests, quests }: any) => {
	const { track } = useRudderEvents();
	const [statusChanging, setStatusChanging] = useState(false);
	const [isPublishing, setIsPublishing] = useState(false);
	const classes = useStyles();

	const formatDate = (date: string) => {
		return new Date(date).toLocaleDateString('en-US', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
		});
	};

	const isQuestLiveOrUpcoming = () => {
		const endDate = new Date(quest.end_date);
		const currentDate = new Date();
		return !quest.end_date || endDate >= currentDate;
	};

	const changeQuestStatus = async () => {
		try {
			setStatusChanging(true);
			const res = await changeQuestStatusApi({
				quest_id: quest._id,
				is_active: !quest.is_active,
			});

			const newQuests = [...quests];
			const questIndex = newQuests.findIndex((q: any) => q._id === quest._id);
			newQuests[questIndex].status = res.data.status;
			newQuests[questIndex].is_active = !quest.is_active;
			setQuests(newQuests);

			showNotification('Success!', res.message);

			track(`Quest ${res.data.status === 'Active' ? 'Paused' : 'Resumed'}`, {
				quest_name: quest.title,
				start_date: quest.start_date,
				end_date: quest.end_date,
			});
		} catch (error) {
			console.error('Failed changing quest status', error);
			showNotification('Error!', 'Failed changing quest status');
		} finally {
			setStatusChanging(false);
		}
	};

	const publishQuest = async () => {
		try {
			setIsPublishing(true);
			const res = await publishQuestApi({ quest_id: quest._id });
			const newQuests = [...quests];
			const questIndex = newQuests.findIndex((q: any) => q._id === quest._id);
			newQuests[questIndex].status = res.data.status;
			setQuests(newQuests);
			showNotification('Success!', 'Quest published successfully');

			track('Quest Published', {
				quest_name: quest.title,
				start_date: quest.start_date,
				end_date: quest.end_date,
			});
		} catch (error) {
			console.error('Failed publishing quest', error);
			showNotification('Error!', 'Failed publishing quest');
		} finally {
			setIsPublishing(false);
		}
	};

	return (
		<Card stretch className='p-4'>
			<CardBody className='p-0'>
				<div className='container-fluid p-0'>
					{/* Main Content Section */}
					<div className='row g-4'>
						{/* Quest Image Column */}
						<div className='col-12 col-md-3 col-lg-3 pr-0'>
							<div
								className='position-relative'
								style={{
									paddingBottom: '100%',
									maxWidth: '180px',
									maxHeight: '180px',
								}}>
								<img
									src={quest.image}
									alt='Quest'
									className='position-absolute w-100 h-100 rounded object-fit-cover'
									style={{
										maxWidth: '180px',
										maxHeight: '180px',
									}}
								/>
							</div>
						</div>

						{/* Quest Details Column */}
						<div className='col-12 col-md-9 col-lg-9'>
							<div className='row g-3'>
								<div className='col-12'>
									<div className='text-muted'>
										{formatDate(quest.start_date)} -{' '}
										{quest.end_date
											? formatDate(quest.end_date)
											: 'No expiration date'}
									</div>
								</div>

								<div className='col-12'>
									<h2 className='h4 mb-0'>{quest.title}</h2>
								</div>

								<div className='col-12'>
									<p className='mb-0'>{quest.description}</p>
								</div>

								{!['Draft', 'Scheduled', 'Ended'].includes(quest.status) && (
									<div className='col-12'>
										<Button
											isDisable={
												statusChanging && !hasPermission('quests', 'edit')
											}
											className={`btn btn-outline-primary d-flex align-items-center justify-content-center ${classes.pauseButton}`}
											onClick={changeQuestStatus}>
											{!isQuestLiveOrUpcoming() ? (
												'Quest Ended'
											) : (
												<>
													{statusChanging ? (
														<Spinner size='15px' />
													) : (
														<Icon
															icon={
																quest.is_active
																	? 'PauseCircle'
																	: 'PlayCircle'
															}
															size='lg'
														/>
													)}
													{quest.is_active
														? 'Pause Quest'
														: 'Resume Quest'}
												</>
											)}
										</Button>
									</div>
								)}
							</div>
						</div>
					</div>

					{/* Draft Actions Section */}
					{quest.status === 'Draft' && (
						<div className='row mt-4'>
							<div className='col-12 d-flex flex-wrap gap-2 justify-content-end'>
								<Link
									href={`/${dashboardPagesMenu.grow.subMenu.quests.path}/edit/${quest._id}/objective`}
									className={`${
										isPublishing ? 'pointer-events-none opacity-50' : ''
									}`}>
									<Button
										className='btn btn-light px-4 py-2'
										style={{ backgroundColor: '#EEF2FF', color: '#4F46E5' }}
										isDisable={isPublishing && hasPermission('quests', 'edit')}>
										Edit Actions
									</Button>
								</Link>
								<Button
									color='primary'
									onClick={publishQuest}
									isDisable={
										isPublishing && hasPermission('quests', ['create', 'edit'])
									}
									className='d-flex align-items-center gap-2'>
									{isPublishing && <Spinner isSmall />}
									<span>Publish</span>
								</Button>
							</div>
						</div>
					)}

					{/* Analytics Section */}
					<div className='row mt-4'>
						<div className='col-12'>
							<div
								className='d-flex align-items-center justify-content-center rounded bg-gray-100 w-100 border-radius-12 p-4'
								style={{
									height: '304px',
								}}>
								<p className='m-0 text-gray-500 fw-medium fs-16px'>
									Analytics will show up here
								</p>
							</div>
						</div>
					</div>
				</div>
			</CardBody>
		</Card>
	);
};

const Index: NextPage = () => {
	const [isListFetching, setIsListFetching] = useState(true);
	const [quests, setQuests] = useState<any>([]);
	const [selectedQuest, setSelectedQuest] = useState<any>('');

	useEffect(() => {
		getQuestsApi()
			.then((res) => {
				setQuests(res.data.quests);
				setSelectedQuest(res.data.quests[0]);
			})
			.catch((error) => console.error('Failed fetching quests', error))
			.finally(() => setIsListFetching(false));
	}, []);

	if (isListFetching) return <LoaderComponent />;

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.quests.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
			</Head>
			<Page container='fluid' className='embed p-2'>
				{quests.length > 0 ? (
					<div className='row h-100'>
						<div className='col embed-container-left'>
							<Card stretch className='rounded-4'>
								<CardHeader>
									<CardLabel>
										<CardTitle tag='h4' className='h4'>
											Quests
										</CardTitle>
									</CardLabel>
									<CardActions>
										<Button
											icon='Add'
											color='primary'
											isLight
											isDisable={!hasPermission('quests', 'create')}
											tag='a'
											to={generatePath(
												dashboardPagesMenu.grow.subMenu.quests.createSteps
													.objective.path,
											)}
											// to={`/${dashboardPagesMenu.grow.subMenu.quests.createSteps.objective.path}`}
										>
											New Quest
										</Button>
									</CardActions>
								</CardHeader>
								<CardBody isScrollable className='pt-0'>
									{quests?.map((quest: any) => (
										<QuestCard
											key={quest._id}
											quest={quest}
											isSelected={quest._id === selectedQuest._id}
											onClick={() => setSelectedQuest(quest)}
										/>
									))}
								</CardBody>
							</Card>
						</div>
						<div className='col'>
							<QuestDetails
								setQuests={setQuests}
								quests={quests}
								quest={selectedQuest}
							/>
						</div>
					</div>
				) : (
					<Card stretch className='rounded-4'>
						<CardBody>
							<div className='border-radius-12 align-items-center d-flex flex-column justify-content-center text-center bg-gray-100 h-100'>
								<Icon
									icon='Ballot'
									color='primary'
									size='4x'
									className='mb-3 text-gray-500 opacity-50'
								/>
								<p className='mb-0 text-gray-900 fw-semibold mb-1 h5'>
									You do not have any quests yet
								</p>
								<p className='small text-gray-600'>
									All quests will be displayed here.
								</p>
								<Button
									icon='add'
									type='button'
									color='primary'
									className='mt-2'
									isDisable={!hasPermission('quests', 'create')}
									isLight
									tag='a'
									to={`/${dashboardPagesMenu.grow.subMenu.quests.createSteps.objective.path}`}>
									New Quest
								</Button>
							</div>
						</CardBody>
					</Card>
				)}
			</Page>
		</PageWrapper>
	);
};

export default Index;
