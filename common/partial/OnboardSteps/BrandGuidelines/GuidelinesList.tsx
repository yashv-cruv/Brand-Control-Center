import React, { FC, useEffect, useState } from 'react';
import Icon from '@components/icon/Icon';
import { IBrandGuidelines } from '@common/partial/OnboardSteps/BrandGuidelines/type';
import { brandGuidelinesListAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import EditGuideline from './EditGuidelineModal';

interface IGuidelinesList {
	isEditable?: boolean;
	BRANDGUIDELINE: any;
	onFormSubmit?: (args: any) => Promise<void>;
	kind?: 'community';
}

const GuidelinesList: FC<IGuidelinesList> = ({
	isEditable = true,
	BRANDGUIDELINE,
	onFormSubmit,
	kind,
}) => {
	const [guidelines, setGuidelines] = useState([]);
	const [openEditGuidelineModal, setOpenEditGuidelineModal] = useState(false);
	const [guidelineItem, setGuidelineItem] = useState({});
	const [guidelineId, setGuidelineId] = useState<number | undefined>();
	const handleEditGuideline = (item: IBrandGuidelines) => {
		if (isEditable) {
			setOpenEditGuidelineModal(!openEditGuidelineModal);
			setGuidelineItem(item);
			setGuidelineId(item.id);
		}
	};

	useEffect(() => {
		setGuidelines(BRANDGUIDELINE);
	}, [BRANDGUIDELINE]);

	const getGuidelinesData = async () => {
		await brandGuidelinesListAPI({ is_default: false })
			.then(({ code, data }) => {
				if (code !== 200) {
					showNotification(
						'Error',
						'Failed to update the community guidelines list. Please try again.',
					);
					return;
				}
				setGuidelines(data);
			})
			.catch((error) => {
				console.error('BRAND GUIDELINE ERROR::', error);
			});
	};

	return (
		<>
			{/* Edit particular guideline item while open modal  */}
			<EditGuideline
				guidelineId={guidelineId}
				guidelines={guidelines}
				guidelineItem={guidelineItem}
				isOpen={openEditGuidelineModal}
				setOpen={setOpenEditGuidelineModal}
				onSetGuidelines={(items: any) => setGuidelines(items)}
				onFormSubmit={async (updatedData) => {
					// Refetch guidelines data after form submit
					await getGuidelinesData();
					// Pass updated data to parent component
					await onFormSubmit?.(updatedData);
					// Close edit guideline modal once guidelines list refetch and update
					setOpenEditGuidelineModal(false);
				}}
				kind={kind}
			/>
			<div className='row'>
				{guidelines.map((item: IBrandGuidelines, index: number) => (
					<div className='col-12 mb-3' key={item.id}>
						<div
							onKeyDown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									if (hasPermission('brand_guidelines', 'edit')) {
										handleEditGuideline(item);
									}
								}
							}}
							role='button'
							tabIndex={0}
							onClick={() => {
								if (hasPermission('brand_guidelines', 'edit')) {
									handleEditGuideline(item);
								}
							}}
							className='d-flex justify-content-between align-items-center bg-gray-100 border-radius-12 p-3'>
							<div className='d-flex'>
								<div className='bg-gray-200 align-items-center d-flex justify-content-center flex-shrink-0 h-32px w-32px rounded-circle margin-right-8 fs-15px fw-medium'>
									{index + 1}
								</div>
								<div>
									<p className='mb-0 fw-semibold'>{item.title}</p>
									<p className='small text-break mb-0 text-body-secondary'>
										{item.description}
									</p>
								</div>
							</div>
							{isEditable && (
								<Icon className='flex-shrink-0' icon='ArrowForwardIos' size='md' />
							)}
						</div>
					</div>
				))}
			</div>
		</>
	);
};

export default GuidelinesList;
