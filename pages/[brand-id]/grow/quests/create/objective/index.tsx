import { NextPage } from 'next';
import Head from 'next/head';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import { useQuestStore } from '@common/partial/Quest/store';
import Button from '@components/bootstrap/Button';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import RadioOptionGroup from '@common/partial/Grow/Quests/Create/Objective/RadioOptionGroup';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../../menu';
import CreateQuestLayout from '../Layout';

interface QuestOption {
	id: string;
	label: string;
}

const reachOptions: QuestOption[] = [
	{ id: 'brandOwned', label: 'Create a Brand-Owned Community' },
	{ id: 'seedCommunities', label: 'Seed Communities with UGC' },
	{ id: 'joinCommunities', label: 'Invite to Join Communities' },
	{ id: 'socialCommerce', label: 'Community-Driven Social Commerce' },
];

const distributionOptions: QuestOption[] = [
	{ id: 'freshContent', label: 'Generate Fresh Content' },
	{ id: 'digitalEngagement', label: 'In-Store to Digital Engagement' },
	{ id: 'zeroPartyData', label: 'Zero-Party Data for Personalization' },
];

const monetizationOptions: QuestOption[] = [
	{ id: 'convertCreators', label: 'Incentivize & Convert Creators' },
	{ id: 'monetizeStreams', label: 'Monetize New Media Streams' },
];

interface FormValues {
	objective: string;
	budget: number;
	mau: number;
}

const validationSchema = Yup.object({
	objective: Yup.string().required('Please select an objective'),
	budget: Yup.number().required('Budget is required').min(1).max(10000),
	mau: Yup.number().required('MAU is required').min(1).max(1000000),
});

const Index: NextPage = () => {
	const router = useBrandRouter();

	const isEdit = router.asPath.includes('edit');
	const questStoreData = useQuestStore((state) => state[isEdit ? 'editQuest' : 'createQuest']);
	const updateQuest = useQuestStore(
		(state) => state[isEdit ? 'updateEditQuest' : 'updateCreateQuest'],
	);
	const clearQuest = useQuestStore(
		(state) => state[isEdit ? 'clearEditQuest' : 'clearCreateQuest'],
	);

	const initialValues: FormValues = {
		objective: questStoreData?.objective || '',
		budget: 5000,
		mau: 500000,
	};
	const getLink = () => {
		return `${router.asPath
			.split('/')
			.slice(0, -1)
			.join('/')}/${dashboardPagesMenu.grow.subMenu.quests.createSteps.settings.path
			.split('/')
			.pop()}`;
	};
	const formik = useFormik({
		initialValues,
		validationSchema,
		validateOnMount: true,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values) => {
			try {
				// Handle form submission here
				updateQuest({
					objective: values.objective,
					stepsCleared:
						(questStoreData?.stepsCleared ?? 0) < 1
							? 1
							: (questStoreData?.stepsCleared ?? 0),
				});
				await router.push(getLink());
			} catch (error) {
				console.error('Form submission error:', error);
			}
		},
	});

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
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.quests.path,
								),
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
				<form onSubmit={formik.handleSubmit}>
					<Card stretch className='rounded-4'>
						<CardHeader>
							<div className='fs-18px fw-semibold'>Select a quest objective</div>
						</CardHeader>
						<CardBody isScrollable className='pt-0'>
							<div className='row'>
								<div className='col-5'>
									{/* Reach Section */}
									<div className='mb-4'>
										<h6 className='fw-500 fs-14 mb-16 text-muted'>Reach</h6>
										<RadioOptionGroup
											options={reachOptions}
											name='objective'
											value={formik.values.objective}
											onChange={(value) =>
												formik.setFieldValue('objective', value)
											}
										/>
									</div>

									{/* Distribution Section */}
									<div className='mb-4'>
										<h6 className='fw-500 fs-14 mb-16 text-muted'>
											Distribution
										</h6>
										<RadioOptionGroup
											options={distributionOptions}
											name='objective'
											value={formik.values.objective}
											onChange={(value) =>
												formik.setFieldValue('objective', value)
											}
										/>
									</div>

									{/* Monetization Section */}
									<div className='mb-4'>
										<h6 className='fw-500 fs-14 mb-16 text-muted'>
											Monetization
										</h6>
										<RadioOptionGroup
											options={monetizationOptions}
											name='objective'
											value={formik.values.objective}
											onChange={(value) =>
												formik.setFieldValue('objective', value)
											}
										/>
									</div>
								</div>
							</div>
						</CardBody>
						<CardFooter className='align-items-center justify-content-end gap-3'>
							<Button
								className='bg-light-200'
								isLink
								color='primary'
								tag='a'
								to={router.generatePath(
									dashboardPagesMenu.grow.subMenu.quests.path,
								)}
								onClick={() => clearQuest()}>
								Cancel
							</Button>

							<Button
								color='primary'
								type='submit'
								isDisable={!formik.values.objective || !formik.isValid}>
								Next
							</Button>
						</CardFooter>
					</Card>
				</form>
			</CreateQuestLayout>
		</PageWrapper>
	);
};

export default Index;
