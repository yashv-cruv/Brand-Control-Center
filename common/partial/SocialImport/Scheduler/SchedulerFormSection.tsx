import React from 'react';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { hasPermission } from '@common/function/permissionUtils';
import SchedulerItem from './SchedulerItem';

interface Props {
	index: number;
	initialName: string;
	socialItems: any[];
	onSetItems: (items: any[]) => void;
	communitySelection: any;
	communityGroupMaps: any;
	isEditMode: boolean;
	isRemoveLastHandle: boolean;
	errors: any;
	isLoadingCreate: boolean;
	setIsEditMode: (val: boolean) => void;
	setSocialItems: (val: any) => void;
	setHandlesByBrand: (val: any) => void;
	setInitialFormikValues: (val: any) => void;
	checkedParents?: any[];
	schedulerList?: any[];
	handleClose: () => void;
	importSource: 'social_import' | 'direct_import' | 'clipit';
	hasAuthorisationError?: boolean;
	hasQueryParamError?: boolean;
	isApiLoading?: boolean;
}

const SchedulerFormSection: React.FC<Props> = ({
	index,
	initialName,
	socialItems,
	onSetItems,
	communitySelection,
	communityGroupMaps,
	isEditMode,
	isRemoveLastHandle,
	errors,
	isLoadingCreate,
	setIsEditMode,
	setSocialItems,
	setHandlesByBrand,
	setInitialFormikValues,
	checkedParents,
	schedulerList,
	handleClose,
	importSource,
	hasAuthorisationError,
	hasQueryParamError,
	isApiLoading,
}) => {
	if (!socialItems || socialItems.length === 0) return null;

	return (
		<>
			<SchedulerItem
				index={index}
				initialName={initialName}
				onSetItems={onSetItems}
				checkedParents={socialItems}
				communitySelection={communitySelection}
				communityGroupMaps={communityGroupMaps}
				isEditMode={isEditMode}
				isRemoveLastHandle={isRemoveLastHandle}
				importSource={importSource}
			/>

			<div className='row'>
				<div className='col-12 d-flex gap-3 justify-content-end'>
					<Button
						isLink
						color='primary'
						onClick={() => {
							setIsEditMode(false);
							setSocialItems([]);
							setHandlesByBrand({});

							if (
								checkedParents?.length === 0 &&
								schedulerList &&
								schedulerList.length > 0
							) {
								setInitialFormikValues({ schedulers: [] });
							} else {
								handleClose();
							}
						}}>
						Cancel
					</Button>

					<Button
						type='submit'
						color='primary'
						isDisable={
							Object.keys(errors).length > 0 ||
							isLoadingCreate ||
							isApiLoading ||
							!hasPermission('import', ['create', 'edit'], true) ||
							communitySelection?.communityGroupMapping.length === 0 ||
							hasAuthorisationError ||
							hasQueryParamError
						}>
						{isLoadingCreate && <Spinner isSmall className='me-2' />}
						Save
					</Button>
				</div>
			</div>
		</>
	);
};

export default SchedulerFormSection;
