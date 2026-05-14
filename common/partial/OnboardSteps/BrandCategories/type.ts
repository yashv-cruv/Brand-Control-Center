export type IFilterCategory = Category[];

export interface IKeyword {
	keyword_id?: number;
	keyword: string;
}

export interface ITopic {
	topic: string;
	keywords: IKeyword[];
	is_selected_topic?: boolean;
}

export interface ICategories {
	category?: string;
	is_selected_cat?: boolean;
	topics?: ITopic[];
}

export type Category = {
	category_id?: string;
	category: string;
	category_name?: string;
	is_selected_cat: boolean;
	topics: Topic[];
};
export type ICategoriesDefault = {
	category_name?: string;
	topics?: TopicDefault[];
};

export type TopicDefault = {
	topic_name: string;
	keywords: string[];
};

export type IAddNewTopic = {
	category_id: string;
	topic_name: string;
	keywords: string[];
};

export type IEditTopic = {
	topic: Topic;
};
export type Topic = {
	topic_id: string;
	topic: string;
	topic_name?: string;
	keywords: Keyword[];
	is_selected_topic: boolean;
};
export type Keyword = {
	keyword_id: string;
	keyword: string;
};

export type IUnSelectedTopics = UnSelectedTopics[];

export type UnSelectedTopics = {
	topic_id: string;
	category_id: string;
};
export type IRemoveKeyword = {
	topic_id: string;
	category_id: string;
	keyword_id: string;
};

export type TCategoryResponse = {
	topics: Pick<Topic, 'topic_id' | 'topic' | 'keywords'>[];
	entity_id: string;
	title: string;
};
