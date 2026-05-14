import React, { FC } from 'react';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import EntityFilter from './EntityFilter';
import { IOwner } from './type';

interface IFilterOwners {
	openedFrom: 'community' | 'loop' | 'post';
	selectedOwners?: IOwner[];
	setSelectedOwners?: React.Dispatch<React.SetStateAction<IOwner[]>>;
	totalOwners: number;
}

const OwnersFilter: FC<IFilterOwners> = ({
	openedFrom,
	selectedOwners = [],
	setSelectedOwners = () => {},
	totalOwners,
}) => {
	// Configuration for owners entity type
	const ownersConfig = {
		type: 'owner' as const,
		idField: 'nickname' as const,
		getEntityId: (owner: IOwner) => owner.nickname,
		getLabel: (owner: IOwner) => owner.name,
		getSubLabel: (owner: IOwner) => `@${owner.nickname}`,
		getAvatar: (owner: IOwner) => ({
			src: validateAvatar(owner.is_avatar, owner.profile_image),
		}),
		searchPlaceholder:
			openedFrom === 'community'
				? 'Search Owners'
				: openedFrom === 'loop'
				  ? 'Search Group Owners'
				  : 'Search Posted By',
	};

	return (
		<EntityFilter
			openedFrom={openedFrom}
			selectedEntities={selectedOwners}
			setSelectedEntities={setSelectedOwners}
			totalEntities={totalOwners}
			config={ownersConfig}
		/>
	);
};

export default OwnersFilter;
