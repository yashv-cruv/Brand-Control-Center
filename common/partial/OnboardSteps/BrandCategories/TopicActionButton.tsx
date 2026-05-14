import React from 'react';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';

interface TopicActionButtonProps {
	onEdit: () => void;
	onDelete: (categoryId: string, topicId: string, topicName: string) => void;
	category: { category_id: string; topics?: Array<{ topic_id: string; topic: string }> };
	topic: { topic_id: string; topic: string };
	permissionStatuses: { edit?: boolean; delete?: boolean };
}

const TopicActionButton: React.FC<TopicActionButtonProps> = ({
	onEdit,
	onDelete,
	category,
	topic,
	permissionStatuses,
}) => {
	return (
		<Button className='border-0 p-0' onClick={(e: React.MouseEvent) => e.stopPropagation()}>
			<Dropdown direction='start'>
				<DropdownToggle hasIcon={false}>
					<Button className='px-2 border-radius-12 border-0 action-button'>
						<Icon icon='MoreHoriz' className='action-button-icon' />
					</Button>
				</DropdownToggle>
				<DropdownMenu className='py-2'>
					<DropdownItem>
						<Button
							icon='Create'
							rounded={1}
							isDisable={permissionStatuses.edit}
							onClick={onEdit}>
							Edit Topic
						</Button>
					</DropdownItem>
					<DropdownItem isDivider />
					<Tooltips
						className={category.topics?.length === 1 ? 'mb-3' : 'd-none mb-3'}
						title={
							category.topics?.length === 1
								? `A single topic is required for each category. The last topic can't be removed.`
								: ''
						}>
						<div>
							<DropdownItem>
								<Button
									icon='Delete'
									rounded={1}
									isDisable={
										permissionStatuses.delete || category.topics?.length === 1
									}
									onClick={() => {
										onDelete(
											category.category_id,
											topic.topic_id ?? '',
											topic.topic ?? '',
										);
									}}>
									Delete Topic
								</Button>
							</DropdownItem>
						</div>
					</Tooltips>
				</DropdownMenu>
			</Dropdown>
		</Button>
	);
};

export default TopicActionButton;
