import React, { FC } from 'react';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import Button from '@components/bootstrap/Button';
import Card, { CardActions, CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';

type TMatrix = {
	views: number;
	clicks: number;
};

type TItems = {
	title: string;
	subTitle: string;
	id: number;
};

interface ICardProps {
	selected: number | undefined;
	items: TItems;
	matrix: TMatrix;
	onSelect(id: number): void;
}

export const EmbedCard: FC<ICardProps> = ({ selected, items, matrix, onSelect }) => {
	const handleSelect = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		if (selected !== items.id) {
			onSelect(items.id);
		} else {
			e.preventDefault();
		}
	};

	return (
		<Card
			borderSize={1}
			shadow='none'
			className={classNames('embed-card p-3 rounded-1 border-info-subtle', {
				'bg-l10-info': selected === items.id,
				'cursor-pointer': selected !== items.id,
			})}
			onClick={handleSelect}>
			<CardLabel>
				<div className='d-flex align-items-center justify-content-between mb-2'>
					<CardTitle className={classNames({ 'text-primary': selected === items.id })}>
						{items.title}
					</CardTitle>
					<CardActions>
						<Dropdown>
							<DropdownToggle hasIcon={false}>
								<Button
									color={selected === items.id ? 'light' : 'primary'}
									isLight
									icon='MoreHoriz'
								/>
							</DropdownToggle>
							<DropdownMenu size='sm'>
								<DropdownItem>Details</DropdownItem>
								<DropdownItem>Clone</DropdownItem>
								<DropdownItem>Delete</DropdownItem>
							</DropdownMenu>
						</Dropdown>
					</CardActions>
				</div>
				<CardSubTitle className='mb-3'>{items.subTitle}</CardSubTitle>
				<CardSubTitle className='text-muted'>
					<small className='me-2'>{matrix.views} views</small>
					<small>{matrix.clicks} clicks</small>
				</CardSubTitle>
			</CardLabel>
		</Card>
	);
};

EmbedCard.propTypes = {
	selected: PropTypes.number,
	onSelect: PropTypes.func.isRequired,
};

EmbedCard.defaultProps = {
	selected: undefined,
};
