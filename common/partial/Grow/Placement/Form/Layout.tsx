'use client';

import React from 'react';
import { generatePath } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';
import Icon from '@components/icon/Icon';
import { dashboardPagesMenu } from '../../../../../menu';

interface LayoutProps {
	children: React.ReactNode;
	onAddStyle: () => void;
	onNext: () => void;
	disableAdd?: boolean;
	isDisable: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
	children,
	onAddStyle,
	onNext,
	disableAdd = false,
	isDisable,
}) => {
	return (
		<Card stretch className='shadow-lg rounded-4'>
			<CardHeader borderSize={1} className='border-0'>
				<CardLabel>
					<CardTitle className='fw-semibold fs-18px'>
						Style
						<Tooltips
							title='Style gets rendered based on the availability of content'
							className='mb-2 opacity-100'
							flip={['top', 'right']}>
							<Icon icon='InfoOutline' size='lg' className='ms-1 text-gray-600' />
						</Tooltips>
					</CardTitle>
				</CardLabel>
				<Button
					icon='Add'
					color='primary'
					className='width-fit-content'
					isLight
					isDisable={disableAdd || !hasPermission('onsite', 'create')}
					onClick={onAddStyle}>
					Add Style
				</Button>
			</CardHeader>
			<CardBody className='py-0' isScrollable>
				{children}
			</CardBody>
			<CardFooter className='border-top z-9'>
				<CardFooterRight>
					<Button
						type='button'
						isLink
						color='primary'
						tag='a'
						to={generatePath(dashboardPagesMenu.grow.subMenu.placement.path)}
						// to={`/${dashboardPagesMenu.grow.subMenu.placement.path}`}
					>
						Cancel
					</Button>
					<Button
						color='primary'
						className='px-3'
						onClick={onNext}
						isDisable={isDisable || !hasPermission('onsite', ['edit', 'view'], true)}>
						Next
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};
