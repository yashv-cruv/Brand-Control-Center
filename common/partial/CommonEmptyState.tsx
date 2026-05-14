import React from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Button, { IButtonProps } from '@components/bootstrap/Button';

interface EmptyStateProps {
	iconName?: string;
	iconSize?: '2x' | '3x' | '4x';
	title?: string;
	titleTag?: React.ElementType;
	subTitle?: string;
	action?: { label: string; props: IButtonProps };
	containerClassName?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
	iconName,
	iconSize = '3x',
	title,
	titleTag: TitleTag = 'h6',
	subTitle,
	action,
	containerClassName,
}) => (
	<div
		className={classNames(
			'd-flex flex-column align-items-center justify-content-center bg-l25-light rounded-1 h-100 gap-3',
			containerClassName,
		)}>
		{iconName && <Icon icon={iconName} size={iconSize} className='text-gray-500' />}
		{(title || subTitle) && (
			<div className='text-center'>
				{title && <TitleTag>{title}</TitleTag>}
				{subTitle && <small className='text-muted'>{subTitle}</small>}
			</div>
		)}
		{action && (
			<Button className='border-radius-12' color='primary' {...action.props}>
				{action.label}
			</Button>
		)}
	</div>
);

export default EmptyState;
