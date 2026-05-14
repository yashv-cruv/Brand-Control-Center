import React from 'react';
import { useFormikContext, getIn } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import { FieldWrapper, SectionTitle } from './Components';
import { PlacementFormData } from '../../types';

type FeedScrollingBehaviorProps = {
	fieldName: string;
	isReadOnly?: boolean;
};

export const FeedScrollingBehavior: React.FC<FeedScrollingBehaviorProps> = ({
	fieldName,
	isReadOnly,
}) => {
	const { values, handleChange } = useFormikContext<PlacementFormData>();

	const getFieldValue = () => {
		return getIn(values, `${fieldName}.scroll_behavior`);
	};

	return (
		<>
			<SectionTitle description='Select how users should navigate between video cards'>
				Feed Scrolling Behavior
			</SectionTitle>

			<div className='col-12'>
				{/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
				<label htmlFor='free_scroll' className='d-flex align-items-center gap-2'>
					<Checks
						id='free_scroll'
						value='free_scroll'
						name={`${fieldName}.scroll_behavior`}
						checked={getFieldValue()}
						onChange={handleChange}
						type='radio'
						className='w-16px h-16px'
						disabled={isReadOnly}
					/>
					<FieldWrapper
						title='Free Scroll'
						description='Users can freely scroll through multiple video cards in the feed.'
						disabled={isReadOnly}
					/>
				</label>
			</div>

			<div className='col-12'>
				<label htmlFor='paging' className='d-flex align-items-center gap-2'>
					<Checks
						id='paging'
						value='paging'
						name={`${fieldName}.scroll_behavior`}
						checked={getFieldValue()}
						onChange={handleChange}
						type='radio'
						className='w-16px h-16px'
						disabled={isReadOnly}
					/>
					<FieldWrapper
						title='Single Video Swipe'
						description='Users swipe up, video to move to the next or previous video'
						disabled={isReadOnly}
					/>
				</label>
			</div>
		</>
	);
};
