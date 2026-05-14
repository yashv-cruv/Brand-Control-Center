import React, { FC } from 'react';
import { defaultImg } from '@common/function/onImageError';
import EntityFilter from './EntityFilter';
import { IGroup } from './type';

interface IFilterGroups {
	openedFrom: 'community' | 'loop' | 'post';
	selectedGroups?: IGroup[];
	setSelectedGroups?: React.Dispatch<React.SetStateAction<IGroup[]>>;
	totalGroups: number;
}

const GroupsFilter: FC<IFilterGroups> = ({
	openedFrom,
	selectedGroups = [],
	setSelectedGroups = () => {},
	totalGroups,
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
		<EntityFilter
			openedFrom={openedFrom}
			selectedEntities={selectedGroups}
			setSelectedEntities={setSelectedGroups}
			totalEntities={totalGroups}
			config={groupsConfig}
		/>
	);
};

export default GroupsFilter;
