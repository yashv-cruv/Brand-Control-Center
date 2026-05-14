import React from 'react';
import Button from '@components/bootstrap/Button';
import { hasPermission } from '@common/function/permissionUtils';
import Tooltips from '@components/bootstrap/Tooltips';
import SocialHandlesSelectorDropdown from '../HandleSelectionDropdown';
import { mergeSocialItems, syncSocialItemsWithHandles } from './functions';

interface Props {
	socialsData: any[];
	handlesByBrand: Record<number, string[]>;
	setHandlesByBrand: (val: any) => void;
	setSocialItems: (val: any) => void;
	allBrands: any;
	isEditMode: boolean;
	setPendingRemove: (val: any) => void;
	isSetRemoveLastHandle: (val: boolean) => void;
	isAllChecked?: boolean;
}

const SchedulerHandleSelector = ({
	socialsData,
	handlesByBrand,
	setHandlesByBrand,
	setSocialItems,
	allBrands,
	isEditMode,
	setPendingRemove,
	isSetRemoveLastHandle,
	isAllChecked = false,
}: Props) => {
	return (
		<Tooltips
			className={isAllChecked ? 'd-block me-3' : 'd-none'}
			placement='left'
			title='All handles are in use, add new handles or delete schedulers to add new'>
			<div>
				<SocialHandlesSelectorDropdown
					data={socialsData}
					handlesByBrand={handlesByBrand}
					setHandlesByBrand={(updated: any) => {
						const isLastItem =
							Object.keys(handlesByBrand).length === 1 &&
							Object.keys(updated).length === 0;

						if (isLastItem && !isEditMode) {
							setPendingRemove({
								socialItems: [],
								handlesByBrand: {},
							});
							isSetRemoveLastHandle(true);
							return;
						}

						setHandlesByBrand(updated);

						setSocialItems((prev: any) => mergeSocialItems(prev, allBrands, updated));

						setSocialItems(syncSocialItemsWithHandles(allBrands, updated));
					}}>
					<Button
						color='primary'
						icon='Add'
						isDisable={
							!hasPermission('import', ['create', 'edit'], true) || isAllChecked
						}
						isOutline>
						Add Handle
					</Button>
				</SocialHandlesSelectorDropdown>
			</div>
		</Tooltips>
	);
};

export default SchedulerHandleSelector;
