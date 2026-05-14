import React from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';

interface AdEventsProps {
	fieldName: string;
	type: 'feed' | 'stream';
	value: 'card_fullscreen' | 'fullscreen';
	onChange: (value: 'card_fullscreen' | 'fullscreen') => void;
	disabled?: boolean;
}

const AdEvents: React.FC<AdEventsProps> = ({
	fieldName,
	type,
	value,
	onChange,
	disabled = false,
}) => {
	return (
		<div>
			<div className='d-flex align-items-center gap-1 mb-3'>
				<span className='fw-medium text-gray-900'>Ad Events</span>
				{/* <Tooltips
					className='mb-2'
					placement='top'
					title={`Choose when ads should play in the ${type === 'feed' ? 'feed' : 'stream'}`}>
					<Icon icon='InfoOutline' className='fs-5 text-gray-600' />
				</Tooltips> */}
			</div>
			<div className='d-flex align-items-center gap-4'>
				<div className='d-flex align-items-center gap-2'>
					<Checks
						type='radio'
						id={`${fieldName}.${type}AdEventCardFullscreen`}
						value='card_fullscreen'
						name={`${fieldName}.${type}.adEvent`}
						label='Show ads in card view & in full screen'
						onChange={() => onChange('card_fullscreen')}
						checked={value}
						className='w-16px h-16px'
						disabled={disabled}
					/>
					{/* <Tooltips
						className='mb-2'
						placement='top'
						title='Ads appear in both placement and full views when Autoplay Video is on'>
						<Icon icon='InfoOutline' className='fs-5 text-gray-600' />
					</Tooltips> */}
				</div>
				<div className='d-flex align-items-center gap-2'>
					<Checks
						type='radio'
						id={`${fieldName}.${type}AdEventOnClick`}
						value='fullscreen'
						name={`${fieldName}.${type}.adEvent`}
						label='Show ads only in full screen'
						onChange={() => onChange('fullscreen')}
						checked={value}
						className='w-16px h-16px'
						disabled={disabled}
					/>
					{/* <Tooltips className='mb-2' placement='top' title='Ads appear only in full view'>
						<Icon icon='InfoOutline' className='fs-5 text-gray-600' />
					</Tooltips> */}
				</div>
			</div>
		</div>
	);
};

export default AdEvents;
