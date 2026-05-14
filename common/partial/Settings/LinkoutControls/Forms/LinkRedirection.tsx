'use client';

import { getIn, useFormikContext } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import { isReadOnlyField } from '@common/function/permissionUtils';
import SectionHeader from '../SectionHeader';
import { TFormData } from '../types';
import { TActionType } from '../helpers';

const LinkRedirection = ({
	fieldName,
	setActionType,
}: {
	fieldName: string;
	setActionType: (arg: TActionType) => void;
}) => {
	const { values, handleChange } = useFormikContext<TFormData>();

	return (
		<>
			<SectionHeader
				title='Link Redirection'
				subTitle='Choose how links added to your posts should be handled when clicked by users.'
			/>

			<div className='col-12'>
				<div className='row g-3'>
					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='inApp' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>In-app Browser</span>
								<small className='text-gray-600'>
									Links will open within the app.{' '}
								</small>
							</label>
							<Checks
								type='radio'
								id='inApp'
								value='inApp'
								name={`${fieldName}.linkouts_inappbrowser`}
								onChange={(e) => {
									handleChange(e);
									setActionType('linkouts_inappbrowser__in_app');
								}}
								checked={getIn(values, `${fieldName}.linkouts_inappbrowser`)}
								className='w-16px h-16px'
								disabled={isReadOnlyField('player_controls')}
							/>
						</div>
					</div>
					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='external' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>External Browser</span>
								<small className='text-gray-600'>
									Links will open in an external browser.
								</small>
							</label>
							<Checks
								type='radio'
								id='external'
								value='external'
								name={`${fieldName}.linkouts_inappbrowser`}
								onChange={(e) => {
									handleChange(e);
									setActionType('linkouts_inappbrowser__external');
								}}
								checked={getIn(values, `${fieldName}.linkouts_inappbrowser`)}
								className='w-16px h-16px'
								disabled={isReadOnlyField('player_controls')}
							/>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export { LinkRedirection };
