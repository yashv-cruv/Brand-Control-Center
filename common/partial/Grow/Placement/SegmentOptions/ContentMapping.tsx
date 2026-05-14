'use client';

import React, { FC } from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import { useFormikContext } from 'formik';
import { StyleFormValues } from '@common/partial/Grow/Placement/Form/types';
import { hasPermission } from '@common/function/permissionUtils';

interface ContentMappingProps {
	index: number;
}

const ContentMapping: FC<ContentMappingProps> = ({ index }) => {
	const { values, handleChange } = useFormikContext<StyleFormValues>();

	return (
		<>
			<div className='row mb-4 mt-4'>
				<div className='col-12'>
					<h5 className='fw-semibold text-gray-800 mb-0'>Content Mapping</h5>
				</div>
			</div>

			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='text-gray-900 fw-normal fs-14px'>
						Map Unique Videos to Sections in Style
					</h5>
				</div>
				<div className='col-auto'>
					<Checks
						id={`styles[${index}].contentMapping.uniqueVideoSection`}
						type='switch'
						onChange={handleChange}
						checked={values.styles[index].contentMapping.uniqueVideoSection}
						className='w-40px h-24px cursor-pointer'
						disabled={!hasPermission('onsite', ['edit', 'create'], true)}
					/>
				</div>
			</div>
			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='text-gray-900 fw-normal fs-14px'>
						Map Unique Linkout Videos Only
					</h5>
				</div>
				<div className='col-auto'>
					<Checks
						id={`styles[${index}].contentMapping.linkoutVideosOnly`}
						type='switch'
						onChange={handleChange}
						checked={values.styles[index].contentMapping.linkoutVideosOnly}
						className='w-40px h-24px cursor-pointer'
						disabled={!hasPermission('onsite', ['edit', 'create'], true)}
					/>
				</div>
			</div>
		</>
	);
};
export default ContentMapping;
