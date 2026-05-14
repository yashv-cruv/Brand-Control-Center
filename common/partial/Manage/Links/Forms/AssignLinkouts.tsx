'use client';

import { type FC } from 'react';
import { Dropdown } from '../CommunityDropDown';

/**
 * The initial selected-items data must use the following structure:
 *
 * {
 *   "community_id_1": [
 *     { "label": "group_name", "value": "group_id" },
 *     { "label": "group_name", "value": "group_id" }
 *   ],
 *
 *   "community_id_2": [
 *     { "label": "group_name", "value": "group_id" },
 *     { "label": "group_name", "value": "group_id" }
 *   ]
 * }
 *
 * Each key represents a community ID, and its value is an array of group objects.
 */

interface IAssignLinkoutProps {
	label?: string;
	initialSelectedItems?: Record<string, { label: string; value: string }[]>;
	handleSelectCommunity: (communities: any) => void;
	handleSelectGroup: (groups: any) => void;
}

const AssignLinkout: FC<IAssignLinkoutProps> = ({
	label,
	initialSelectedItems = {},
	handleSelectCommunity,
	handleSelectGroup,
}) => {
	return (
		<div>
			<label className='form-label' htmlFor='assign-linkout'>
				{label || 'Assign linkouts to (Optional)'}
			</label>
			<Dropdown
				handleSelectCommunity={handleSelectCommunity}
				handleSelectGroup={handleSelectGroup}
				defaultSelectedItems={initialSelectedItems}
				hasPermission
				isValid
				options={{
					hiddenCountSuffix: '',
					menu: { showCTAButton: false },
				}}
			/>
		</div>
	);
};

export { AssignLinkout };
