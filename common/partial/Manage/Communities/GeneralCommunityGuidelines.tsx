import { FC, useEffect, useState } from 'react';
import Button from '@components/bootstrap/Button';
import { IBrandGuidelines } from '@common/partial/OnboardSteps/BrandGuidelines/type';
import GuidelinesList from '@common/partial/OnboardSteps/BrandGuidelines/GuidelinesList';
import AddGuideline from '@common/partial/OnboardSteps/BrandGuidelines/AddGuidelineModal';
import EditGuidelines from '@common/partial/OnboardSteps/BrandGuidelines/EditGuidelinesModal';
import { brandGuidelinesListAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';

interface ICommunityGuidelines {
	guidelinesList: any[];
	onSave: (updatedData: any) => Promise<void>;
}

const CommunityGuidelines: FC<ICommunityGuidelines> = ({ guidelinesList, onSave }) => {
	// open add guideline modal
	const [isOpenAddGuideline, setIsOpenAddGuideline] = useState<boolean>(false);

	// open edit guideline modal
	const [isOpenEditGuideline, setIsOpenEditGuideline] = useState<boolean>(false);
	const handleEditGuideline = () => {
		setIsOpenEditGuideline(!isOpenEditGuideline);
	};

	// get selected guidelines and set in a state
	const [guidelines, setGuidelines] = useState<IBrandGuidelines[]>([]);

	// get default guidelines and set in a state
	const [defaultGuidelines, setDefaultGuidelines] = useState<IBrandGuidelines[]>([]);
	const getDefaultGuidelinesData = () => {
		const payload = {
			is_default: true,
		};
		brandGuidelinesListAPI(payload)
			.then((res: any) => {
				setDefaultGuidelines(res.data);
			})
			.catch((error) => {
				console.error('BRAND GUIDELINE ERROR::', error);
			});
	};

	useEffect(() => {
		getDefaultGuidelinesData();
	}, []);

	useEffect(() => {
		setGuidelines(guidelinesList);
	}, [guidelinesList]);

	const handleOnSubmit = async (data: any) => {
		await onSave(data);
	};

	return (
		<>
			{/* Add new guideline Modal */}
			<AddGuideline
				isOpenAddGuideline={isOpenAddGuideline}
				setIsOpenAddGuideline={setIsOpenAddGuideline}
				onSubmit={handleOnSubmit}
				defaultGuidelines={defaultGuidelines}
				oldGuidelines={guidelines}
				kind='community'
			/>
			{/* Edit Guidelines List Reordering Modal */}
			<EditGuidelines
				isOpenEditGuideline={isOpenEditGuideline}
				setIsOpenEditGuideline={setIsOpenEditGuideline}
				guidelines={guidelines}
				onGuidelines={(items) => setGuidelines(items)}
				onSubmit={handleOnSubmit}
				kind='community'
			/>

			<div className='col'>
				<label className='fw-semibold fs-14px' htmlFor='description'>
					Community Guidelines
				</label>
				<p className='text-muted fs-12px' id='description'>
					Guidelines help set expectations for how people should take part in your
					community and help shape the community’s culture. Use the template or get
					started from scratch.
				</p>
			</div>
			<div className='col-auto'>
				{guidelines.length > 0 && (
					<Button
						isLink
						icon='Create'
						color='primary'
						className='me-3'
						isDisable={!hasPermission('communities', 'edit')}
						onClick={handleEditGuideline}>
						Edit
					</Button>
				)}
				<Button
					icon='Add'
					color='primary'
					className='px-4'
					isLight
					isDisable={!hasPermission('communities', 'edit')}
					onClick={() => setIsOpenAddGuideline(true)}>
					{guidelines.length > 0 ? 'Add Guideline' : 'Create Guidelines'}
				</Button>
			</div>

			<div className='col-12 mt-3'>
				<GuidelinesList
					BRANDGUIDELINE={guidelines}
					onFormSubmit={async (updatedData) => {
						await handleOnSubmit(updatedData);
					}}
					kind='community'
				/>
			</div>
		</>
	);
};

export default CommunityGuidelines;
