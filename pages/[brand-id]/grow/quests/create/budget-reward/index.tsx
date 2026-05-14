import { NextPage } from 'next';
import Head from 'next/head';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { useQuestStore } from '@common/partial/Quest/store';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import CustomSelect from '@components/CustomSelect';
import Icon from '@components/icon/Icon';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../../menu';
import CreateQuestLayout from '../Layout';

const validationSchema = Yup.object({
	budget: Yup.number()
		.required('Budget is required')
		.min(0, 'Budget must be greater than 0')
		.typeError('Please enter a valid number'),
	maxEarnings: Yup.number()
		.required('Max Earnings is required')
		.min(1, 'Max Earnings must be greater than 0')
		.test('max-earnings', 'Max Earnings cannot be greater than Budget', function (value) {
			return !value || !this.parent.budget || value <= this.parent.budget;
		})
		.typeError('Please enter a valid number'),
});

const Index: NextPage = () => {
	const router = useBrandRouter();

	const isEdit = router.asPath.includes('edit');
	const questStoreData = useQuestStore((state) => state[isEdit ? 'editQuest' : 'createQuest']);
	const updateQuest = useQuestStore(
		(state) => state[isEdit ? 'updateEditQuest' : 'updateCreateQuest'],
	);

	const getLink = () => {
		return `${router.asPath
			.split('/')
			.slice(0, -1)
			.join('/')}/${dashboardPagesMenu.grow.subMenu.quests.createSteps['review-activate'].path
			.split('/')
			.pop()}`;
	};

	const formik = useFormik({
		initialValues: {
			budget: questStoreData?.totalBudget || 10000,
			earningType: questStoreData?.earningType || 'dynamic',
			maxEarnings: questStoreData?.maxEarnings || 10,
		},
		validationSchema,
		validateOnMount: true,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values) => {
			updateQuest({
				totalBudget: values.budget,
				earningType: values.earningType,
				maxEarnings: values.maxEarnings,
				stepsCleared:
					(questStoreData?.stepsCleared ?? 0) < 4
						? 4
						: (questStoreData?.stepsCleared ?? 0),
			});
			await router.push(getLink());
		},
	});

	const rules = [
		'Customers must complete all required milestones to qualify for rewards.',
		'Only customers who meet the specific criteria of the Quest are eligible to receive the cash reward.',
		"If brand's balance falls below a minimum threshold, the Quest will automatically pause until the balance is restored.",
		'The Quest will automatically end when either the maximum number of winners is reached or the Quest total budget is exhausted.',
	];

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
				<form onSubmit={formik.handleSubmit} className='d-flex flex-column h-100'>
					<Card>
						<CardHeader>
							<div className='fs-18px fw-semibold'>Set up your budget</div>
						</CardHeader>
						<CardBody>
							<div className='col-6 gap-2'>
								<div className='row pt-2'>
									<div className='row'>
										<label
											htmlFor='budget'
											className='mb-2 ps-0 fs-14px fw-medium'>
											Quest total budget{' '}
											<span className='text-danger'>*</span>
										</label>
									</div>
									<div className='row pt-1'>
										<div className='position-relative ps-0'>
											<FormGroup id='budget'>
												<InputGroup>
													<InputGroupText className='text-gray-700 fw-medium fs-12px'>
														$
													</InputGroupText>
													<Input
														id='budget'
														className='rounded-end'
														onChange={formik.handleChange}
														onBlur={formik.handleBlur}
														value={formik.values.budget}
														isValid={
															formik.touched.budget &&
															!formik.errors.budget
														}
														isTouched={formik.touched.budget}
														invalidFeedback={formik.errors.budget}
														validFeedback='Looks good!'
														placeholder='Enter buget in USD'
														component='NumberFormat'
														// @ts-ignore
														onWheel={(e) => e.target.blur()} // Disable mouse wheel scroll
														onKeyDown={(e) => {
															if (
																e.key === 'ArrowUp' ||
																e.key === 'ArrowDown'
															) {
																e.preventDefault(); // Disable arrow key scroll
															}
														}}
														// @ts-ignore
														allowNegative={false}
														decimalScale={1}
														thousandSeparator={false}
														maxLength={6}
													/>
												</InputGroup>
											</FormGroup>
										</div>
									</div>
								</div>
							</div>

							<hr />
							<div className='gap-2'>
								<p className='row mb-0 fs-18px fw-semibold'>Set up your rewards</p>
								<div className='row pt-2'>
									<div className='row'>
										<div className='mb-2 ps-0 fs-14px fw-medium'>
											Cash customer earn{' '}
											<span className='text-danger'>*</span>
										</div>
									</div>
									<div className='row pt-1'>
										<div className='col-6 ps-0'>
											<CustomSelect
												showSelected
												placeholder=''
												value={formik.values.earningType}
												onChange={(value) => {
													formik.setFieldValue('earningType', value);
												}}
												inputStyle={{ minWidth: '128px' }}
												options={[
													{ label: 'Fixed', value: 'fixed' },
													{ label: 'Dynamic', value: 'dynamic' },
												]}
											/>
										</div>
										<div className='col-6'>
											<FormGroup id='maxEarnings'>
												<InputGroup>
													<InputGroupText className='text-gray-700 fw-medium fs-12px'>
														$
													</InputGroupText>
													<Input
														id='maxEarnings'
														className='rounded-end'
														onChange={formik.handleChange}
														onBlur={formik.handleBlur}
														value={formik.values.maxEarnings}
														isValid={
															formik.touched.maxEarnings &&
															!formik.errors.maxEarnings
														}
														isTouched={formik.touched.maxEarnings}
														invalidFeedback={formik.errors.maxEarnings}
														validFeedback='Looks good!'
														placeholder='Enter max earnings'
														component='NumberFormat'
														// @ts-ignore
														onWheel={(e) => e.target.blur()}
														onKeyDown={(e) => {
															if (
																e.key === 'ArrowUp' ||
																e.key === 'ArrowDown'
															) {
																e.preventDefault();
															}
														}}
														// @ts-ignore
														allowNegative={false}
														decimalScale={1}
														thousandSeparator={false}
														maxLength={6}
													/>
												</InputGroup>
											</FormGroup>
										</div>
										{formik.values.earningType === 'fixed' && (
											<div className='col-6 pt-4 ps-0'>
												<label
													htmlFor='maxWinners'
													className='mb-2 fs-14px fw-medium'>
													Maximum number of winners
												</label>
												<Input
													disabled
													id='maxWinners'
													name='maxWinners'
													type='number'
													className='form-control pe-5 fw-medium'
													value={
														formik.values.budget /
														formik.values.maxEarnings
													}
													onChange={formik.handleChange}
													onBlur={formik.handleBlur}
													style={{ minWidth: '100px' }}
												/>
											</div>
										)}
									</div>
								</div>
							</div>

							<hr />
							<div className='mb-4 fw-semibold fs-18px'>Rules & Guidelines</div>
							<div className='d-flex flex-column gap-3'>
								{rules.map((rule) => (
									<div key={rule} className='d-flex align-items-start gap-2'>
										<div>
											<Icon size='sm' icon='CustomCheck' />
										</div>
										<div>
											<span className='fs-14px fw-medium'>{rule}</span>
										</div>
									</div>
								))}
							</div>
						</CardBody>
						<CardFooter className='justify-content-end align-items-center gap-3'>
							<Button color='primary' isLight onClick={() => router.back()}>
								Back
							</Button>
							<Button
								type='submit'
								color='primary'
								isDisable={!formik.isValid || formik.isSubmitting}>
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
