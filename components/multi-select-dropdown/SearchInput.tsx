import React from 'react';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Icon from '@components/icon/Icon';
import classNames from 'classnames';

interface SearchInputProps {
	kind: 'community' | 'group';
	searchTerm: string;
	onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	selectedCount?: number;
	totalCount?: number;
}

const SearchInput: React.FC<SearchInputProps> = ({
	kind,
	searchTerm,
	onSearchChange,
	selectedCount,
	totalCount,
}) => {
	return (
		<li
			className={classNames('position-sticky top-0 z-1 bg-white px-2 pt-3', {
				'pb-2': kind === 'group',
			})}>
			<FormGroup className='mb-2'>
				<InputGroup>
					<InputGroupText id='addon1'>
						<Icon icon='Search' size='lg' className='text-body-tertiary fs-4' />
					</InputGroupText>
					<Input
						type='search'
						placeholder={`Search ${kind}`}
						value={searchTerm}
						onChange={onSearchChange}
					/>
				</InputGroup>
			</FormGroup>
			{kind === 'community' && (
				<p className='text-gray-700 fw-medium position-sticky top-0 z-1 bg-white mb-0 p-2'>
					{selectedCount} of {totalCount} Communities
				</p>
			)}
		</li>
	);
};

export default SearchInput;
