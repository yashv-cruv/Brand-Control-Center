import React, { FC } from 'react';
import NewEntityFilter from './NewEntityFilter';
import { ITopic } from './type';

interface IFilterTopics {
	openedFrom: 'community' | 'loop' | 'post';
	selectedTopics?: ITopic[];
	setSelectedTopics?: React.Dispatch<React.SetStateAction<ITopic[]>>;
}

const TopicsFilter: FC<IFilterTopics> = ({
	openedFrom,
	selectedTopics = [],
	setSelectedTopics = () => {},
}) => {
	// Configuration for topics entity type
	const topicsConfig = {
		type: 'topic' as const,
		idField: 'topic_id' as const,
		getEntityId: (topic: ITopic) => String(topic.topic_id),
		getLabel: (topic: ITopic) => topic.topic,
		searchPlaceholder: 'Search Topics',
	};

	return (
		<NewEntityFilter
			openedFrom={openedFrom}
			selectedEntities={selectedTopics}
			setSelectedEntities={setSelectedTopics}
			config={topicsConfig}
		/>
	);
};

export default TopicsFilter;
