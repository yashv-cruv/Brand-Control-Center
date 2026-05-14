import { FC, useEffect, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { IBrandGuidelines } from '@common/partial/OnboardSteps/BrandGuidelines/type';
import { brandGuidelinesAPI, brandGuidelinesListAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';
import GuidelinesList from './GuidelinesList';
import AddGuideline from './AddGuidelineModal';
import EditGuidelines from './EditGuidelinesModal';
import GuidelinesEmptyView from './GuidelinessEmptyView';

interface IReviewBrandGuidelines {
	kind?: string;
	onStepCompleted?: (step: string, grp: string) => void;
	onSuccessStep?: () => void;
	isStepCompleted?: boolean;
}

const ReviewBrandGuidelines: FC<IReviewBrandGuidelines> = ({
	kind,
	isStepCompleted,
	onStepCompleted,
	onSuccessStep,
}) => {
	const [isLoading, setIsLoading] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// open add guideline modal
	const [isOpenAddGuideline, setIsOpenAddGuideline] = useState<boolean>(false);
	const handleAddGuideline = () => {
		setIsOpenAddGuideline(!isOpenAddGuideline);
	};

	// open edit guideline modal
	const [isOpenEditGuideline, setIsOpenEditGuideline] = useState<boolean>(false);
	const handleEditGuideline = () => {
		setIsOpenEditGuideline(!isOpenEditGuideline);
	};

	// get selected guidelines and set in a state
	const [guidelines, setGuidelines] = useState<IBrandGuidelines[]>([]);
	const getGuidelinesData = async () => {
		setIsLoading(true);
		await brandGuidelinesListAPI({ is_default: false })
			.then((res: any) => {
				setGuidelines(res.data);
			})
			.catch((error) => {
				console.error('BRAND GUIDELINE ERROR::', error);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	// get default guidelines and set in a state
	const [defaultGuidelines, setDefaultGuidelines] = useState<IBrandGuidelines[]>([]);
	const getDefaultGuidelinesData = () => {
		const payload = {
			is_default: true,
		};
		setIsLoading(true);
		brandGuidelinesListAPI(payload)
			.then((res: any) => {
				setDefaultGuidelines(res.data);
			})
			.catch((error) => {
				console.error('BRAND GUIDELINE ERROR::', error);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	useEffect(() => {
		getGuidelinesData();
		getDefaultGuidelinesData();
	}, []);

	const handleOnContinue = () => {
		const payload = {
			guidelines: {
				updated: guidelines,
			},
		};
		setIsSubmitting(true);
		brandGuidelinesAPI(payload)
			.then((res: any) => {
				if (res.code === 200) {
					showNotification(
						'Success!',
						'Brand guidelines have been updated successfully.',
					);
					if (onSuccessStep) onSuccessStep();
					if (onStepCompleted) onStepCompleted('TAB_PERSONA', 'BRAND_ELEMENTS');
				}
			})
			.catch((error) => console.error('Error in update brand guidelines api::', error))
			.finally(() => setIsSubmitting(false));
	};

	const handleOnSUbmit = () => {
		// Check "Guidelines Selection" step is completed or not
		if (!isStepCompleted && kind !== 'setting') {
			handleOnContinue();
		} else {
			if (onSuccessStep) onSuccessStep();
			if (onStepCompleted) onStepCompleted('TAB_PERSONA', 'BRAND_ELEMENTS');
		}
	};

	return (
		<>
			{/* Add new guideline Modal */}
			<AddGuideline
				isOpenAddGuideline={isOpenAddGuideline}
				setIsOpenAddGuideline={setIsOpenAddGuideline}
				onSubmit={getGuidelinesData}
				defaultGuidelines={defaultGuidelines}
				oldGuidelines={guidelines}
			/>
			{/* Edit Guidelines List Reordering Modal */}
			<EditGuidelines
				isOpenEditGuideline={isOpenEditGuideline}
				setIsOpenEditGuideline={setIsOpenEditGuideline}
				guidelines={guidelines}
				onGuidelines={(items) => setGuidelines(items)}
				onSubmit={getGuidelinesData}
			/>
			<Card stretch className='mb-0 rounded-4'>
				{kind === 'setting' ? (
					<CardHeader className='pb-0'>
						<div className='border-bottom fw-semibold w-100 pb-3 d-flex justify-content-between align-items-lg-center gap-3'>
							<div>
								<h4 className='fw-semibold text-gray-900'>Brand Guidelines</h4>
								<p className='mb-0 fw-lighter text-gray-700'>
									These will be used to define the community guidelines. We will
									require all invitees to agree to these guidelines before joining
									your brand communities.
								</p>
							</div>
							<div className='flex-shrink-0'>
								<Button
									className='me-3'
									isLink
									icon='Create'
									color='primary'
									isDisable={!hasPermission('brand_guidelines', 'edit')}
									onClick={handleEditGuideline}>
									Edit{' '}
								</Button>
								<Button
									icon='add'
									type='button'
									color='primary'
									isLight
									isDisable={!hasPermission('brand_guidelines', 'create')}
									onClick={handleAddGuideline}>
									Add guidelines
								</Button>
							</div>
						</div>
					</CardHeader>
				) : (
					<CardHeader className='pb-0'>
						<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
							<Icon icon='Assignment' color='primary' size='3x' className='fs-1' />
							<div>
								<p className='small text-gray-600 fw-lighter mb-2'>Step 3 of 4</p>
								<h4 className='fw-semibold text-gray-900'>
									Set up your brand guidelines
								</h4>
								<p className='mb-0 fw-lighter text-gray-700'>
									These will be used to define the community guidelines. We will
									require all invitees to agree to these guidelines before joining
									your brand communities.
								</p>
							</div>
						</div>
					</CardHeader>
				)}

				{isLoading ? (
					<CardBody>
						<div className='align-items-center d-flex h-100 justify-content-center'>
							<Spinner color='primary' />
						</div>
					</CardBody>
				) : (
					<CardBody isScrollable>
						{guidelines.length && guidelines.length > 0 ? (
							<>
								{kind !== 'setting' && (
									<div className='row mb-3'>
										<div className='col d-flex align-items-center justify-content-between'>
											<h5 className='fw-semibold text-gray-900'>
												Guidelines
											</h5>
											<div className='d-flex gap-3'>
												<Button
													isLink
													icon='Create'
													color='primary'
													isDisable={
														!hasPermission('brand_guidelines', 'edit')
													}
													onClick={handleEditGuideline}>
													Edit{' '}
												</Button>
												<Button
													icon='add'
													type='button'
													color='primary'
													isLight
													isDisable={
														!hasPermission('brand_guidelines', 'create')
													}
													onClick={handleAddGuideline}>
													Add guidelines
												</Button>
											</div>
										</div>
									</div>
								)}
								{/* View Guidelines List */}
								<GuidelinesList
									BRANDGUIDELINE={guidelines}
									onFormSubmit={async () => {
										await getGuidelinesData();
									}}
								/>
							</>
						) : (
							<GuidelinesEmptyView
								onSetAddGuideline={(status: boolean) =>
									setIsOpenAddGuideline(status)
								}
							/>
						)}
					</CardBody>
				)}
				<div className='px-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				{kind !== 'setting' && (
					<CardFooter className='min-h-auto'>
						<CardFooterRight>
							<Button
								type='submit'
								color='primary'
								onClick={handleOnSUbmit}
								isDisable={
									isSubmitting ||
									!hasPermission('brand_guidelines', ['create', 'edit'], true)
								}>
								{isSubmitting && <Spinner isSmall inButton />}
								Continue
							</Button>
						</CardFooterRight>
					</CardFooter>
				)}
			</Card>
		</>
	);
};

export default ReviewBrandGuidelines;
