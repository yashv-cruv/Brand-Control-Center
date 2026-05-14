import React from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import classNames from 'classnames';
import Tooltips from '@components/bootstrap/Tooltips';

interface IAccessCheckboxProps {
	formik: any;
	id: string;
	label: string;
	viewMode?: 'create' | 'view';
	accessValue?: {
		post_creation?: boolean;
		import_videos?: boolean;
		generate_ai_videos?: boolean;
	};
}

const AccessCheckbox: React.FC<IAccessCheckboxProps> = ({
	formik,
	id,
	label,
	viewMode,
	accessValue,
}) => {
	const trueCount = [
		accessValue?.post_creation,
		accessValue?.import_videos,
		accessValue?.generate_ai_videos,
	].filter(Boolean).length;

	// Show tooltip if exactly 1 or 2 are true
	const shouldShowTooltip = trueCount === 1 || trueCount === 2;

	const isAllowed = (() => {
		switch (id) {
			case 'isUploadVideoAndPost':
				return accessValue?.post_creation;
			case 'isSocialImport':
				return accessValue?.import_videos;
			case 'isAIGenerate':
				return accessValue?.generate_ai_videos;
			default:
				return true;
		}
	})();

	return (
		<div className='col-12'>
			<div className='d-flex align-items-center gap-2'>
				<Checks
					id={id}
					type='checkbox'
					className={classNames('w-16px h-16px', {
						'bg-gray-200 border-gray-500 border-2': !isAllowed && viewMode === 'create',
					})}
					onChange={formik.handleChange}
					checked={formik.values[id]}
					disabled={viewMode === 'view' || !isAllowed}
				/>
				<Tooltips
					title='Plan for selected groups already exists, change the pricing model or group selection to add this service'
					placement='top'
					className={classNames('mb-3', {
						'd-block': !isAllowed && shouldShowTooltip,
						'd-none': isAllowed || !shouldShowTooltip,
					})}>
					<span
						className={classNames('fw-medium text-gray-900', {
							'text-gray-500': !isAllowed && viewMode === 'create',
						})}>
						{label}
					</span>
				</Tooltips>
			</div>
		</div>
	);
};

export default AccessCheckbox;
