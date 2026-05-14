'use client';

import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Button, { ButtonGroup } from '@components/bootstrap/Button';

type TView = 'list' | 'grid';

interface ViewToggleProps {
	isGridView: boolean;
	handleViewChange: (view: TView) => void;
}

const ViewToggle = ({ isGridView, handleViewChange }: ViewToggleProps) => {
	const baseClassName = 'navigation-link navigation-link-pill';

	const handleLinkClick = (shouldSwitchView: boolean, view: TView) => {
		if (shouldSwitchView) {
			handleViewChange(view);
		}
	};

	return (
		<ButtonGroup className='flex-nowrap' ariaLabel='view-toggle'>
			<Button
				className={classNames(baseClassName, { 'bg-light-100': isGridView })}
				isActive={!isGridView}
				isLink
				onClick={() => handleLinkClick(isGridView, 'list')}>
				<span className='navigation-link-info'>
					<Icon className='navigation-icon m-0' icon='ListAlt' />
				</span>
			</Button>
			<Button
				className={classNames(baseClassName, { 'bg-light-100': !isGridView })}
				isActive={isGridView}
				isLink
				onClick={() => handleLinkClick(!isGridView, 'grid')}>
				<span className='navigation-link-info'>
					<Icon className='navigation-icon m-0' icon='GridView' />
				</span>
			</Button>
		</ButtonGroup>
	);
};

export { ViewToggle };
