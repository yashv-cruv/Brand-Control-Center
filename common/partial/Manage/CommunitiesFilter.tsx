// CommunitiesFilter.tsx
import React, { FC } from 'react';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import EntityFilter from './EntityFilter';
import { ICommunity } from './type';

interface IFilterCommunities {
	openedFrom: 'community' | 'loop' | 'post';
	selectedCommunities?: ICommunity[];
	setSelectedCommunities?: React.Dispatch<React.SetStateAction<ICommunity[]>>;
	totalCommunities: number;
}

const CommunitiesFilter: FC<IFilterCommunities> = ({
	openedFrom,
	selectedCommunities = [],
	setSelectedCommunities = () => {},
	totalCommunities,
}) => {
	// Configuration for communities entity type
	const communitiesConfig = {
		type: 'community' as const,
		idField: 'community_id' as const,
		getEntityId: (community: ICommunity) => String(community.community_id),
		getLabel: (community: ICommunity) => community.name,
		getAvatar: (community: ICommunity) => ({
			src: community.dp_s ?? defaultImg('community'),
			fallbackType: 'community' as const,
		}),
		// Add custom brand badge renderer for communities
		renderExtraContent: (community: ICommunity) => (
			<div className='d-flex align-items-center gap-2 bg-light-100 border-radius-30 padding-top-2 padding-right-8 padding-bottom-2 padding-left-2'>
				<Avatar
					src={community.brand?.logo ?? defaultImg('user')}
					size={20}
					placeholder={defaultImg('user')}
					onError={(e) => onImageError(e, 'user')}
					className='ml-2'
				/>
				<span className='text-gray-900 fw-normal fs-10px'>on {community.brand?.name}</span>
			</div>
		),
		searchPlaceholder: 'Search communities',
	};

	return (
		<EntityFilter
			openedFrom={openedFrom}
			selectedEntities={selectedCommunities}
			setSelectedEntities={setSelectedCommunities}
			totalEntities={totalCommunities}
			config={communitiesConfig}
		/>
	);
};

export default CommunitiesFilter;
