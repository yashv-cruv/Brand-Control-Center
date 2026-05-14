import React, { FC } from 'react';
import { defaultImg } from '@common/function/onImageError';
import { IGroup } from './type';
import NewEntityFilter from './NewEntityFilter';

interface IFilterGroups {
	openedFrom: 'community' | 'loop' | 'post';
	selectedGroups?: IGroup[];
	setSelectedGroups?: React.Dispatch<React.SetStateAction<IGroup[]>>;
}

const NewGroupsFilter: FC<IFilterGroups> = ({
	openedFrom,
	selectedGroups = [],
	setSelectedGroups = () => {},
}) => {
	// Configuration for groups entity type
	const groupsConfig = {
		type: 'group' as const,
		idField: 'chat_id' as const,
		getEntityId: (group: IGroup) => String(group.chat_id),
		getLabel: (group: IGroup) => group.name,
		getAvatar: () => ({
			src: defaultImg('group'),
			fallbackType: 'group' as const,
		}),
		searchPlaceholder: 'Search groups',
	};

	return (
		<NewEntityFilter
			openedFrom={openedFrom}
			selectedEntities={selectedGroups}
			setSelectedEntities={setSelectedGroups}
			config={groupsConfig}
		/>
	);
};

export default NewGroupsFilter;
