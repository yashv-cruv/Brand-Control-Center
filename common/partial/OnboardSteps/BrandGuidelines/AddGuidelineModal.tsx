import React, { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { brandGuidelinesAPI } from '@lib/api/onbordingstep';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import SuggestedBrand from './SuggestedGuideline';
import CustomGuideline from './CustomGuideline';
import { IBrandGuidelines } from './type';
import GuidelinesList from './GuidelinesList';

interface AddGuidelineProps {
	defaultGuidelines: IBrandGuidelines[];
	isOpenAddGuideline: boolean;
	setIsOpenAddGuideline(val: boolean): void;
	onSubmit: (args?: any) => void;
	oldGuidelines: IBrandGuidelines[];
	kind?: 'community' | undefined;
}

const AddGuideline: FC<AddGuidelineProps> = ({
	defaultGuidelines,
	isOpenAddGuideline,
	setIsOpenAddGuideline,
	onSubmit,
	oldGuidelines,
	kind,
}) => {
	const { track } = useRudderEvents();

	// For unique guideline by title
	const filteredGuidelines = defaultGuidelines.filter(
		(dg) =>
			!oldGuidelines.some(
				(ag) => ag.title.trim().toLowerCase() === dg.title.trim().toLowerCase(),
			),
	);

	const [customGuidelineData, setCustomGuidelineData] = useState<IBrandGuidelines[]>([]);
	const [suggestedGuidelines, setSuggestedGuidelines] = useState<IBrandGuidelines[]>([]);
	const [addCustomModal, setAddCustomModal] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [modalStatus, setModalStatus] = useState<'Add' | 'New' | 'Edit'>('Add');

	// remove position and id key from array
	const cleanedCustomGuidelineData = customGuidelineData.map(({ id, position, ...rest }) => ({
		...rest,
	}));

	// rename key id => guideline_id
	const renamedGuidelines = suggestedGuidelines.map(({ id, ...rest }, index) => ({
		guideline_id: id,
		position: index + 1,
		...rest,
	}));

	// merge suggested and custom guideline array
	const mergedGuidelines = [...renamedGuidelines, ...cleanedCustomGuidelineData];

	// final guideline array
	const finalArray = mergedGuidelines.map(({ ...rest }, index) => ({
		position: index + 1,
		...rest,
	}));

	const handleSubmit = () => {
		const payload = {
			guidelines: {
				added: finalArray,
			},
		};
		if (oldGuidelines) {
			// @ts-ignore
			payload.guidelines.updated = oldGuidelines;
			const newPosition = oldGuidelines.length + 1;
			// set position as per new guideline
			payload.guidelines.added = finalArray.map(({ ...item }) => ({
				...item,
				position: newPosition + item.position - 1,
			}));
		}

		if (kind === 'community') {
			onSubmit(payload);
			setIsOpenAddGuideline(false);
		} else {
			setIsLoading(true);
			brandGuidelinesAPI(payload)
				.then((res: any) => {
					if (res.code === 200) {
						showNotification(
							'Success!',
							'Brand Guidelines has been updated successfully',
						);
						track('GuidelinesAdded', {
							added_guidelines: payload.guidelines.added,
						});
					}
					onSubmit();
				})
				.catch((error) => {
					console.error('BRAND GUIDELINE ERROR::', error);
				})
				.finally(() => {
					setIsLoading(false);
					setIsOpenAddGuideline(false);
				});
		}
	};

	// handle custom guideline toggle
	const handleCustomGuideline = () => {
		setAddCustomModal(!addCustomModal);
		setModalStatus('New');
	};

	useEffect(() => {
		setAddCustomModal(false);
	}, [isOpenAddGuideline]);

	const modalTitle = {
		Add: 'Add guidelines',
		New: 'New guideline',
		Edit: 'Edit guideline',
	};

	return (
		<OffCanvas
			setOpen={setIsOpenAddGuideline}
			isOpen={isOpenAddGuideline}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					setIsOpenAddGuideline(e);
					setModalStatus('Add');
				}}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold text-gray-900'>
					{addCustomModal && (
						<Button
							className='w-auto me-3'
							color='link'
							isLink
							icon='ArrowBack'
							onClick={() => {
								setAddCustomModal(false);
								setModalStatus('Add');
							}}
						/>
					)}
					{/* eslint-disable-next-line no-nested-ternary */}
					{modalTitle[modalStatus]}
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				{!addCustomModal && (
					<div className='row'>
						<div className='col-md-12 mb-4'>
							<Button
								onClick={handleCustomGuideline}
								className='w-100'
								type='button'
								color='primary'
								isOutline
								isLight
								icon='Add'>
								New Guideline
							</Button>
						</div>
					</div>
				)}
				<CustomGuideline
					addCustomModal={addCustomModal}
					onSetAddCustomModal={(status) => setAddCustomModal(status)}
					onSelectedItems={(selected) => setCustomGuidelineData(selected)}
					handleModalType={(type: 'Edit' | 'Add') => setModalStatus(type)}
					modalStatus={modalStatus}
					oldGuidelines={oldGuidelines}
				/>
				{!addCustomModal && (
					<>
						{oldGuidelines.length > 0 && (
							<div className='col-12 mb-3'>
								<h5 className='fw-normal fw-medium'>Added</h5>
							</div>
						)}

						<GuidelinesList BRANDGUIDELINE={oldGuidelines} isEditable={false} />

						<SuggestedBrand
							onSelectedItems={(selected) => setSuggestedGuidelines(selected)}
							defaultGuidelines={filteredGuidelines}
						/>
					</>
				)}
			</OffCanvasBody>
			{!addCustomModal && (
				<div className='row m-0'>
					<div className='col-auto p-3'>
						<Button
							type='button'
							color='primary'
							onClick={handleSubmit}
							className={classNames('border-radius-12', {
								'opacity-25': isLoading || finalArray.length === 0,
							})}
							isDisable={isLoading || finalArray.length === 0}>
							{isLoading && <Spinner className='me-2' isSmall />}Save
						</Button>
						<Button
							type='button'
							isLink
							color='primary'
							className='ms-3'
							onClick={() => setIsOpenAddGuideline(false)}>
							Cancel
						</Button>
					</div>
				</div>
			)}
		</OffCanvas>
	);
};

export default AddGuideline;
