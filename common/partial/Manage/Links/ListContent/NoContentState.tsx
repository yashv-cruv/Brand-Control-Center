import EmptyState from '@common/partial/CommonEmptyState';
import { TListVariant, TPagination } from '../types';

interface NoContentStateProps {
	variant: TListVariant;
	isOpenModal: () => void;
	canAddLinks?: boolean;
	selectedBlockedTab?: TPagination['selectedBlockedTab'];
}

export const NoContentState = ({
	variant,
	isOpenModal,
	selectedBlockedTab,
	canAddLinks = false,
}: NoContentStateProps) => {
	if (variant === 'blocked') {
		if (selectedBlockedTab === 'blocked-domains') {
			return (
				<EmptyState
					iconName='CustomLinkList'
					iconSize='2x'
					title='Your block list is empty'
					subTitle='Add domains here to prevent them from appearing in linkout suggestions.'
					action={{
						label: 'Add Domain',
						props: {
							icon: 'Add',
							isLight: true,
							onClick: () => isOpenModal(),
							isDisable: !canAddLinks,
						},
					}}
				/>
			);
		}
		// Default to blocked-links
		return (
			<EmptyState
				iconName='CustomLinkList'
				iconSize='2x'
				title='Your block list is empty'
				subTitle='Add links here to prevent them from appearing in linkout suggestions.'
				action={{
					label: 'Add Link',
					props: {
						icon: 'Add',
						isLight: true,
						onClick: () => isOpenModal(),
						isDisable: !canAddLinks,
					},
				}}
			/>
		);
	}

	return (
		<EmptyState
			iconName='CustomLinkList'
			iconSize='2x'
			title='There are no links added'
			subTitle='Get started by adding your links'
			action={{
				label: 'Add Link',
				props: {
					icon: 'Add',
					isLight: true,
					onClick: () => isOpenModal(),
					isDisable: !canAddLinks,
				},
			}}
		/>
	);
};
