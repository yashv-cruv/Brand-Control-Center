interface Topic {
	topic_id: string;
	category_id: string;
	keyword_name?: string;
	keyword_id?: string;
}

// formate Suggested Category
export function formatSuggestedCategories(categoryArray: any) {
	return categoryArray.map((category: any, catIndex: number) => ({
		category_id: catIndex.toString(),
		category: category?.name,
		categoryChecked: true,
		topics: category.topics.map((topic: any, topicIndex: number) => ({
			topic_id: `${catIndex}_${topicIndex}`,
			topic: topic?.name,
			topicChecked: true,
			keywords: topic.keywords.map((keyword: string, keywordIndex: number) => ({
				keyword_id: `${catIndex}_${topicIndex}_${keywordIndex}`,
				keyword,
			})),
		})),
	}));
}

// formate Suggested Category
export function formatSavedCategories(categoryArray: any) {
	return categoryArray.map((category: any) => {
		return {
			category_id: category.entity_id.toString(),
			category: category?.title,
			categoryChecked: true,
			topics: category.topics.map((topic: any) => {
				return {
					topic_id: topic.topic_id,
					topic: topic?.topic,
					keywords: topic.keywords,
					topicChecked: true,
				};
			}),
		};
	});
}

// Filter selected category
export function filterAddCategoriesData(categoriesData: any) {
	return categoriesData
		?.filter((category: any) => category.categoryChecked || category.categoryIndeterminate) // Filter categories by categoryChecked
		.map((category: any) => ({
			category_name: category.category,
			topics: category.topics
				.filter((topic: any) => topic.topicChecked) // Filter topics by topicChecked
				.map((topic: any) => ({
					topic_name: topic.topic,
					keywords: topic.keywords.map((keyword: any) => keyword.keyword),
				})),
		}));
}

// Filter un selected category ids
export function filterUnselectedCategoryIds(categoriesData: any) {
	return categoriesData
		?.filter((category: any) => !category.categoryChecked && !category.categoryIndeterminate)
		.map((category: any) => category.category_id);
}

// Filter un selected topics with category_id and topic_id
export function filterUnSelectedTopics(categoriesData: any) {
	return categoriesData?.flatMap(
		(category: any) =>
			category.topics
				?.filter((topic: any) => !topic.topicChecked)
				.map((topic: any) => ({
					topic_id: topic.topic_id,
					category_id: category.category_id,
				})),
	);
}

// Function to generate the new category in the correct format
export const generateNewCategory = (newCategory: any, categoryList: any) => {
	const newCategoryId = categoryList.length; // Generate a new category ID based on the current list length
	const topics = newCategory.topics.map((topic: any, topicIndex: any) => ({
		topic_id: `${newCategoryId}_${topicIndex}`,
		topic: topic.topic_name,
		topicChecked: true,
		keywords: topic.keywords.map((keyword: any, keywordIndex: any) => ({
			keyword_id: `${newCategoryId}_${topicIndex}_${keywordIndex}`,
			keyword,
		})),
	}));

	return {
		category_id: `${newCategoryId}`,
		category: newCategory.category_name,
		categoryChecked: true,
		topics,
	};
};

export function filterAddNewKeywords(
	data: any,
	existingKeywords: string[],
	editTopic: any,
): Topic[] {
	return data.keywords
		.filter((keyword: string) => !existingKeywords.includes(keyword))
		.map((keyword: string) => ({
			topic_id: editTopic.topic.topic_id,
			category_id: data.category_id,
			keyword_name: keyword,
		}));
}

export function filterRemovedKeywords(editTopic: any, data: any): Topic[] {
	return editTopic.topic.keywords
		.filter((keyword: any) => !data.keywords.includes(keyword.keyword))
		.map((keyword: any) => ({
			topic_id: editTopic.topic.topic_id,
			category_id: data.category_id,
			keyword_id: keyword.keyword_id,
		}));
}

// rename categoryChecked → selected
// rename topicChecked → selected
// rename keywordChecked → selected
export const filterSelectedCategoryWithIds = (categoriesData: any[]) => {
	return categoriesData?.map(
		({ category_id, categoryChecked, categoryIndeterminate, topics, ...rest }) => ({
			entity_id: category_id,
			...rest,
			selected: categoryChecked,
			topics: topics.map(({ topicChecked, keywords, ...topic }: any) => ({
				...topic,
				selected: topicChecked,
				keywords: keywords.map(({ keywordChecked, ...keyword }: any) => ({
					...keyword,
					selected: keywordChecked,
				})),
			})),
		}),
	);
};
