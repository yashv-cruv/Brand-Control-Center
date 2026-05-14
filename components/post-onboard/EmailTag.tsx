import React, { FC, useEffect, useRef, useState } from 'react';
import { ReactTags } from 'react-tag-autocomplete';
import Icon from '@components/icon/Icon';
import { emailRegex } from '@lib/regex';
import { sanitizeInput } from '@components/bootstrap/utils';
import { COLORS } from '@styles/colors';

interface IEmailTagProps {
	chips: any;
	onChipAdd?(list: any): void;
	required(req: boolean): void;
	disabled?: boolean;
	onValidEmail?(email: string): void;
	onError?(error: string | null): void;
	isExists?: boolean;
	shouldPreventAction?: boolean;
	apiError?: string | null;
}

const EmailTag: FC<IEmailTagProps> = ({
	chips,
	onChipAdd,
	required,
	disabled,
	onValidEmail,
	onError,
	isExists = false,
	shouldPreventAction = false,
	apiError = null,
}) => {
	const [selectedEmail, setSelectedEmail] = useState<any>([]);
	const [inputValue, setInputValue] = useState('');

	const inputRef: any = useRef(null);

	const handleAddition = (newTag: any) => {
		if (shouldPreventAction) return;
		setSelectedEmail([...selectedEmail, newTag]);
		if (onChipAdd) onChipAdd((prev: any) => [...prev, newTag]);
	};

	const handleDelete = (i: any) => {
		setSelectedEmail(selectedEmail.filter((tag: any, index: any) => index !== i));
		if (onChipAdd) onChipAdd(selectedEmail.filter((tag: any, index: any) => index !== i));
	};

	const customTag = ({ classNames: newClass, tag, title, onClick, ...tagProps }: any) => {
		// eslint-disable-next-line no-useless-escape
		const isValid = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g.test(tag.label);

		return (
			<span
				title={tag.label}
				// eslint-disable-next-line react/jsx-props-no-spreading
				{...tagProps}
				className='text-gray-900 fw-medium d-flex align-items-center ps-3 pe-2 padding-left-8 padding-right-8 border-radius-20 '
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

	/**
	 * Validate with regex and matching with existing emails and it's
	 * @param value - The email value to validate
	 * @returns The result of email validation based on whether selectedEmail has items
	 */
	const onValidate = (value: string) => {
		const sanitizedValue = sanitizeInput(value);
		const isEmailInSelected =
			selectedEmail.length > 0 &&
			selectedEmail.some((mailID: any) => mailID.value.startsWith(sanitizedValue));

		return !isEmailInSelected && emailRegex.test(sanitizedValue);
	};

	/**
	 * Validate with regex and matching with existing emails and it's
	 * @param value - The email value to validate
	 * @returns Error message
	 */
	const validateWithFeedback = (value: string) => {
		// eslint-disable-next-line no-useless-escape
		const sanitizedValue = sanitizeInput(value);
		const isEmailValid = emailRegex.test(sanitizedValue);

		if (!isEmailValid) {
			const errorMessage = 'Enter valid email';
			if (onError) onError(errorMessage);
			return errorMessage;
		}

		if (selectedEmail.some((mailID: any) => mailID.value.startsWith(sanitizedValue))) {
			const errorMessage = 'Email already exists';
			if (onError) onError(errorMessage);
			return errorMessage;
		}

		if (apiError) {
			const errorMessage = `${value} ${apiError}`;
			if (apiError) onError?.(errorMessage);
			return errorMessage;
		}

		if (isExists) {
			const errorMessage = `${value} email already exists`;
			if (onError) onError(errorMessage);
			return errorMessage;
		}

		if (onError) onError(null);
		return null;
	};

	const handleOnChange = (val: string) => {
		required(false);
		setInputValue(sanitizeInput(val));
		onValidEmail?.(sanitizeInput(val));
	};

	const handleOnBlur = () => {
		if (shouldPreventAction) return; // Check condition if true so not add as chip

		const sanitizedValue = sanitizeInput(inputValue);
		onValidEmail?.(sanitizedValue);
		if (onValidate(sanitizedValue)) {
			handleAddition({ value: sanitizedValue, label: sanitizedValue });
			inputRef.current.input.value = '';
			setInputValue('');
		}
	};

	useEffect(() => {
		setSelectedEmail(chips);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='react-tag-hide-listbox'>
			<ReactTags
				ref={inputRef}
				labelText=''
				selected={selectedEmail}
				suggestions={[]}
				onAdd={handleAddition}
				onDelete={handleDelete}
				noOptionsText=''
				allowNew
				newOptionText='%value%'
				placeholderText={chips.length < 1 ? 'Enter email: eg johndoe@example.com' : ''}
				renderTag={customTag}
				activateFirstOption
				onValidate={onValidate}
				delimiterKeys={shouldPreventAction ? [] : ['Enter', 'Tab']}
				onInput={handleOnChange}
				onBlur={handleOnBlur}
				isDisabled={disabled}
			/>
			<small className='text-black-50 d-block'>Press enter to add</small>
			{inputValue.includes('@') && (
				<span className='text-danger small'>{validateWithFeedback(inputValue)}</span>
			)}
		</div>
	);
};

export default EmailTag;
