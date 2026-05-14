'use client';

import { useEffect, useRef } from 'react';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import { useInputStyles } from './styles';

interface Props {
	id?: string;
	name?: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	placeholder?: string;
	className?: string;
	minRows?: number;
	maxHeightPx?: number;
	isValid?: boolean;
	isTouched?: boolean;
	invalidFeedback?: string;
	readOnly?: boolean;
	allowEnterKey?: boolean;
	allowPasteNewLines?: boolean;
}

export const ContentEditableInput = ({
	id,
	name,
	value,
	onChange,
	onBlur,
	placeholder = '',
	minRows = 1,
	maxHeightPx,
	className,
	isValid,
	isTouched,
	invalidFeedback,
	readOnly,
	allowEnterKey = true,
	allowPasteNewLines = true,
}: Props) => {
	const classes = useInputStyles();

	const PROPS = {
		id,
		name: name === null ? id : name,
		className: classNames(
			{ [classes.ceInput]: !readOnly },
			{
				'form-control ce-input pe-3': !readOnly,
				'form-control-plaintext': readOnly,
				'is-invalid': !isValid && isTouched && invalidFeedback,
				'is-valid': !isValid && isTouched && !invalidFeedback,
			},
			className,
		),
	};

	const ref = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		if (el.innerText !== value) {
			el.innerText = value;
		}
		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		adjustHeight();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [value]);

	const adjustHeight = () => {
		const el = ref.current;
		if (!el) return;

		el.style.height = 'auto';

		const cs = getComputedStyle(el);
		const lineHeight = parseFloat(cs.lineHeight || '20');
		const minHeight = Math.max(lineHeight * minRows, 0);

		const newHeight = Math.max(el.scrollHeight, minHeight);
		el.style.height = `${newHeight}px`;

		if (maxHeightPx && newHeight > maxHeightPx) {
			el.style.height = `${maxHeightPx}px`;
			el.style.overflowY = 'auto';
		} else {
			el.style.overflowY = 'hidden';
		}
	};

	// Prevent Enter key if not allowed
	const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'Enter' && !allowEnterKey) {
			e.preventDefault();
		}
	};

	const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
		const text = e.currentTarget.innerText;
		onChange(text);
		adjustHeight();
	};

	// Handle paste behavior with control over newline allowance
	const handlePaste = (e: React.ClipboardEvent) => {
		e.preventDefault();
		let text = e.clipboardData.getData('text');

		if (!allowPasteNewLines) {
			text = text.replace(/\r?\n|\r/g, ' ');
		}

		document.execCommand('insertText', false, text);
		adjustHeight();
	};

	return (
		<FormGroup className='flex-grow-1'>
			<InputGroup className='flex-nowrap'>
				<InputGroupText>
					<Icon icon='Link' className='text-black-50' />
				</InputGroupText>
				{/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
				<div
					ref={ref}
					role='textbox'
					aria-multiline='true'
					contentEditable
					suppressContentEditableWarning
					data-placeholder={placeholder}
					spellCheck={false}
					onKeyDown={handleKeyDown}
					onInput={handleInput}
					onPaste={handlePaste}
					onBlur={onBlur}
					{...PROPS}
				/>
			</InputGroup>
			{isTouched && invalidFeedback ? (
				<p className='fs-12px text-danger pt-1'>{invalidFeedback}</p>
			) : (
				// eslint-disable-next-line react/jsx-no-useless-fragment
				<></>
			)}
		</FormGroup>
	);
};
