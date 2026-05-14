import Button from '@components/bootstrap/Button';
import Alert from '@components/bootstrap/Alert';
import { FC, useState } from 'react';
import { useRouter } from 'next/router';
import Icon from '@components/icon/Icon';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import CustomSelect from '@components/CustomSelect';
import PlacementView from './PlacementView';
import { PlacementDetailsWithData } from '../types';

interface PlacementPreviewProps {
	placementDetails: PlacementDetailsWithData;
	showStyleSelection: boolean | undefined;
}

const PlacementPreview: FC<PlacementPreviewProps> = ({ placementDetails, showStyleSelection }) => {
	const router = useRouter();
	const { id } = router.query;
	const [activeView, setActiveView] = useState<'desktop' | 'mobile'>('desktop');
	const [styletype, setStyleType] = useState<'with_section' | 'without_section'>('with_section');

	// Generate a placement ID from the router query or create a default one
	const placementId = id?.toString() || 'preview-placement';

	return (
		<div className='position-relative'>
			{showStyleSelection && (
				<div className='position-absolute top-0 start-0 p-3'>
					<InputGroup className='w-100'>
						<InputGroupText className='text-gray-600 fw-medium'>Style</InputGroupText>
						<CustomSelect
							options={[
								{
									label: 'With Section',
									value: 'with_section',
								},
								{
									label: 'Without Section',
									value: 'without_section',
								},
							]}
							placeholder='Select'
							value={styletype}
							onChange={(value) =>
								setStyleType(value as 'with_section' | 'without_section')
							}
							className='flex-fill'
							inputStyle={{
								borderRadius: '0px 12px 12px 0px',
								width: '175px',
							}}
							showSelected
						/>
					</InputGroup>
				</div>
			)}
			{/* Floating Toggle - Top Right */}
			<div className='position-absolute top-0 end-0 d-flex gap-2 z-1 margin-right-30 margin-top-15'>
				<Button
					className='border-radius-4'
					icon='CustomDesktop'
					type='button'
					color='primary'
					isActive={activeView === 'desktop'}
					isLight={activeView === 'mobile'}
					onClick={() => setActiveView('desktop')}
					size='sm'
				/>
				<Button
					className='border-radius-4'
					icon='CustomMobile'
					type='button'
					color='primary'
					isActive={activeView === 'mobile'}
					isLight={activeView === 'desktop'}
					onClick={() => setActiveView('mobile')}
					size='sm'
				/>
			</div>

			{/* Main Content */}
			<div className='row'>
				<div className='col-12'>
					<PlacementView
						placementId={placementId}
						placementDetails={placementDetails}
						activeView={activeView}
						styletype={styletype}
					/>
				</div>
			</div>

			{/* Alert - Bottom Left */}
			{/* {activeView === 'mobile' && ( */}
			<div className='position-absolute bottom-0 start-0 z-1 m-3'>
				<Alert className='mb-0 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
					<Icon icon='Info' color='warning' size='lg' />
					Preview shown for reference only.
				</Alert>
			</div>
			{/* )} */}
		</div>
	);
};

export default PlacementPreview;
