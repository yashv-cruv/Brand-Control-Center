'use client';

import React, { FC } from 'react';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { useFormikContext } from 'formik';
import { StyleFormValues } from '@common/partial/Grow/Placement/Form/types';
import { hasPermission } from '@common/function/permissionUtils';

interface ContentRestrictionProps {
	index: number;
}

const ContentRestriction: FC<ContentRestrictionProps> = ({ index }) => {
	const { values, handleChange } = useFormikContext<StyleFormValues>();
	return (
		<>
			<div className='row mb-4 mt-4'>
				<div className='col-12'>
					<h5 className='fw-semibold text-gray-800 mb-0'>Content Restriction</h5>
				</div>
			</div>

			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='text-gray-900 fw-normal fs-14px'>Allow Pinned Videos Only</h5>
				</div>
				<ChecksGroup className='col-auto'>
					<Checks
						id={`styles[${index}].restrictions.pinnedOnly`}
						type='switch'
						onChange={handleChange}
						checked={values.styles[index].restrictions.pinnedOnly}
						className='w-40px h-24px cursor-pointer'
						disabled={!hasPermission('onsite', ['edit', 'create'], true)}
					/>
				</ChecksGroup>
			</div>
			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='text-gray-900 fw-normal fs-14px'>
						Allow Same URL Linkout Videos Only
					</h5>
				</div>
				<div className='col-auto'>
					<Checks
						id={`styles[${index}].restrictions.sameUrlOnly`}
						type='switch'
						onChange={handleChange}
						checked={values.styles[index].restrictions.sameUrlOnly}
						className='w-40px h-24px cursor-pointer'
						disabled={!hasPermission('onsite', ['edit', 'create'], true)}
					/>
				</div>
			</div>
			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='text-gray-900 fw-normal fs-14px'>
						Allow Same Brand’s Videos Only
					</h5>
				</div>
				<div className='col-auto'>
					<Checks
						id={`styles[${index}].restrictions.sameBrandOnly`}
						type='switch'
						onChange={handleChange}
						checked={values.styles[index].restrictions.sameBrandOnly}
						className='w-40px h-24px cursor-pointer'
						disabled={!hasPermission('onsite', ['edit', 'create'], true)}
					/>
				</div>
			</div>
			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='text-gray-900 fw-normal fs-14px'>
						Videos from Recommendation Engine Only
					</h5>
				</div>
				<div className='col-auto'>
					<Checks
						id={`styles[${index}].restrictions.recommendationOnly`}
						type='switch'
						onChange={handleChange}
						checked={values.styles[index].restrictions.recommendationOnly}
						className='w-40px h-24px cursor-pointer'
						disabled={!hasPermission('onsite', ['edit', 'create'], true)}
					/>
				</div>
			</div>
		</>
	);
};
export default ContentRestriction;
