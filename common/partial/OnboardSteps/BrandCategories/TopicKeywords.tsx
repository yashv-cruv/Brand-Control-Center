import React from 'react';
import Icon from '@components/icon/Icon';
import { hasPermission } from '@common/function/permissionUtils';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';

interface Keyword {
	keyword_id: string;
	keyword: string;
	keywordChecked: boolean;
}

interface TopicKeywordsProps {
	kind: 'onboard' | 'manage' | 'placement';
	topic: {
		keywords: Keyword[];
		topic_id: string;
	};
	categoryId: string;
	onRemoveKeyword?: (categoryId: string, topicId: string, keywordId: string) => void;
	onToggleKeyword?: (categoryId: string, topicId: string, keywordId: string) => void;
}

const TopicKeywords: React.FC<TopicKeywordsProps> = ({
	kind,
	topic,
	categoryId,
	onRemoveKeyword,
	onToggleKeyword,
}) => {
	const keywordCount = topic.keywords.reduce((total, item) => total + item.keyword.length, 0);

	return (
		<div
			className={classNames('margin-top-15', {
				'margin-left-28': kind !== 'manage',
			})}>
			<p className='mb-1 text-gray-900 fw-medium align-items-center d-flex justify-content-between small'>
				Keywords{' '}
				{kind === 'onboard' && <span className='text-gray-500'>{keywordCount} / 1000</span>}
			</p>

			{topic.keywords.length > 0 ? (
				<div className='d-flex flex-wrap gap-2 categories-topic-wrap'>
					{topic.keywords.map((keyword) => (
						<>
							{kind === 'placement' && (
								<Button
									style={{
										wordBreak: 'break-all',
									}}
									key={keyword.keyword_id}
									className={classNames(
										'font-size-12px fw-light py-1 px-2 text-start',
										keyword?.keywordChecked
											? 'bg-primary-subtle text-primary border-primary'
											: 'bg-gray-200 border-gray-400',
									)}
									onClick={() =>
										onToggleKeyword &&
										onToggleKeyword(
											categoryId,
											topic.topic_id,
											keyword.keyword_id,
										)
									}>
									{keyword.keyword}
								</Button>
							)}
							{kind !== 'placement' && (
								<span key={keyword.keyword_id} className='categories-topic-bedge'>
									{keyword.keyword}
									{kind === 'onboard' &&
										onRemoveKeyword &&
										hasPermission('brand_categories', ['create', 'edit']) && (
											<Icon
												icon='Clear'
												className='text-body-tertiary cursor-pointer'
												size='lg'
												onClick={() =>
													onRemoveKeyword(
														categoryId,
														topic.topic_id,
														keyword.keyword_id,
													)
												}
											/>
										)}
								</span>
							)}
						</>
					))}
				</div>
			) : (
				<p className='text-gray-500 small'>No Keywords found</p>
			)}
		</div>
	);
};

export default TopicKeywords;
