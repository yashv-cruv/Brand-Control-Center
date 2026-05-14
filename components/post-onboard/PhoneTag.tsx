import Icon from '@components/icon/Icon';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
	isValidPhoneNumber,
	formatPhoneNumber,
	formatPhoneNumberIntl,
	isPossiblePhoneNumber,
} from 'react-phone-number-input';
import { ReactTags } from 'react-tag-autocomplete';
import { sanitizeInput } from '@components/bootstrap/utils';
import { COLORS } from '@styles/colors';

interface IPhoneNoTagProps {
	chips: any;
	onChipAdd(list: any): void;
	required(req: boolean): void;
}

const PhoneTag: FC<IPhoneNoTagProps> = ({ chips, onChipAdd, required }) => {
	const [selectedPhone, setSelectedPhone] = useState<any>([]);
	const [inputValue, setInputValue] = useState('');

	const inputRef: any = useRef(null);

	const handleAddition = (newTag: any) => {
		const sanitizedTag = {
			...newTag,
			value: sanitizeInput(newTag.value),
			label: sanitizeInput(newTag.label),
		};
		setSelectedPhone([...selectedPhone, sanitizedTag]);
		onChipAdd((prev: any) => [...prev, sanitizedTag]);
	};

	const handleDelete = (i: any) => {
		setSelectedPhone(selectedPhone.filter((tag: any, index: any) => index !== i));
		onChipAdd(selectedPhone.filter((tag: any, index: any) => index !== i));
	};

	const customTag = ({ classNames: newClass, tag, title, onClick, ...tagProps }: any) => {
		const isValid = /^([+]\d{1,2})?\d{6,16}$/.test(tag.label);

		return (
			<span
				title={tag.label}
				// eslint-disable-next-line react/jsx-props-no-spreading
				{...tagProps}
				className='text-gray-900 fw-medium d-flex align-items-center py-0 padding-left-8 padding-right-8 border-radius-20'
				style={{
					minHeight: '25px',
					backgroundColor: COLORS.blue200,
				}}>
				{!isValid && (
					<Icon
						title='Invalid'
						icon='WarningAmber'
						color='danger'
						className='me-2 fs-18px'
					/>
				)}
				{tag.label}
				<Icon
					title='Remove'
					icon='Close'
					onClick={onClick}
					className='text-gray-600 fs-18px margin-left-4 cursor-pointer'
				/>
			</span>
		);
	};

	const onValidate = (value: string): boolean => {
		if (
			!value ||
			!isValidPhoneNumber(value) ||
			!formatPhoneNumber(value) ||
			!formatPhoneNumberIntl(value) ||
			!isPossiblePhoneNumber(value)
		) {
			return false;
		}
		return true;
	};

	const validateWithFeedback = (value: string) => {
		if (!value) {
			return false;
		}

		if (
			!isValidPhoneNumber(value) ||
			!formatPhoneNumber(value) ||
			!formatPhoneNumberIntl(value) ||
			!isPossiblePhoneNumber(value)
		) {
			return 'Enter valid phone number';
		}

		return true;
	};

	const handleOnChange = (val: string) => {
		const sanitizedValue = sanitizeInput(val);
		required(false);
		setInputValue(sanitizedValue);
	};

	const handleOnBlur = () => {
		const sanitizedValue = sanitizeInput(inputValue);
		if (onValidate(sanitizedValue)) {
			handleAddition({ value: sanitizedValue, label: sanitizedValue });
			inputRef.current.input.value = '';
		}
	};

	useEffect(() => {
		setSelectedPhone(chips);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='react-tag-hide-listbox'>
			<ReactTags
				ref={inputRef}
				labelText=''
				selected={selectedPhone}
				suggestions={[]}
				onAdd={handleAddition}
				onDelete={handleDelete}
				noOptionsText=''
				allowNew
				newOptionText='%value%'
				placeholderText={chips.length < 1 ? 'Enter number: eg +11234567890' : ''}
				renderTag={customTag}
				activateFirstOption
				onValidate={(value: string) => onValidate(sanitizeInput(value))}
				delimiterKeys={['Enter', 'Tab']}
				onInput={handleOnChange}
				onBlur={handleOnBlur}
			/>
			<small className='text-black-50 d-block'>Press enter to add</small>
			{inputValue && (
				<span className='text-danger small'>{validateWithFeedback(inputValue)}</span>
			)}
		</div>
	);
};

export default PhoneTag;
