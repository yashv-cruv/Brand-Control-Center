import { FormikProps } from 'formik';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import { Close } from '@components/icon/material-icons';
import classNames from 'classnames';

interface ISearchInput {
	formik?: FormikProps<{ [key: string]: { value: string } }>;
	id: string;
	value: string;
	placeholder?: string;
	onChange?: (val: string) => void;
	className?: string;
	isDisabled?: boolean;
}

const SearchInput = ({
	formik,
	id,
	value: _val,
	placeholder,
	onChange,
	className,
	isDisabled,
}: ISearchInput) => {
	const value: any = formik?.values[id] || _val;

	const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (formik) {
			formik.handleChange(e);
		}
		if (onChange) {
			onChange(e.target.value);
		}
	};

	const handleOnClear = () => {
		if (formik) {
			formik.setFieldValue(id, '');
		}
		if (onChange) {
			onChange('');
		}
	};

	return (
		<InputGroup className={className}>
			<InputGroupText>
				<Icon className='text-black-50 fs-16px' icon='Search' forceFamily='material' />
			</InputGroupText>

			<Close
				className={classNames(
					'text-gray-600 position-absolute w-16px h-16px z-6 cursor-pointer top-50 translate-middle-y',
					{ 'd-none': !value },
				)}
				style={{
					right: '5px',
				}}
				onClick={handleOnClear}
			/>

			<Input
				id={id}
				placeholder={placeholder || 'Search'}
				aria-label={`search-${id}`}
				ariaDescribedby='Search'
				type='search'
				onChange={handleOnChange}
				value={value}
				disabled={isDisabled}
			/>
		</InputGroup>
	);
};

export default SearchInput;
