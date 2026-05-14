import { HTMLAttributes, useState, useMemo } from 'react';
import { useFormikContext } from 'formik';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import { StyleFormValues } from './types';
import VariableDropdown from './VaribaleDropdown';
import AddVariableModal from './AddVariableModal';
import { useVariables } from '../VariableContext';

interface VariableInputProps extends HTMLAttributes<HTMLElement> {
	index: number;
	lable: string;
	charLength?: number;
	name: string;
	value: string;
	touched?: boolean;
	error?: string;
	placeholder?: string;
	inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
	isRequired?: boolean;
}

export const VariableInput = ({
	index,
	lable,
	charLength,
	name,
	value,
	touched,
	error,
	placeholder = 'Enter @ to add variables or describe the style',
	inputProps,
	isRequired = true,
	...restProps
}: VariableInputProps) => {
	const { variables, refetchVariables } = useVariables();
	const { isValid, handleChange, setFieldValue, values } = useFormikContext<StyleFormValues>();

	const [searchQuery, setSearchQuery] = useState('');
	const [open, setOpen] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Check if current value is a complete variable
	const isCompleteVariable = useMemo(() => {
		return (
			value.startsWith('@') && variables.some((variable) => value === `@${variable.label}`)
		);
	}, [value, variables]);

	const variableList = useMemo(() => {
		// Extract all relevant text content from styles and their sections
		const extractedTextFields = values.styles.flatMap(({ title, subTitle, sections = [] }) => [
			title,
			subTitle,
			...sections.flatMap((section) => [
				section.title,
				section.sub_title,
				section.thumbnail,
				section.cover,
			]),
		]);

		// Map through each variable to calculate its updated usage count
		return variables.map((variable) => {
			const { label, usageCount } = variable;

			// Count how many times this variable label appears in the current form texts
			const currentUsageCount = extractedTextFields.reduce((count, text) => {
				return text?.includes(`@${label}`) ? count + 1 : count;
			}, 0);

			// Adjust usage count based on previous usage (from API) and current usage (in form)
			const adjustedUsageCount = Math.max(0, usageCount + (currentUsageCount - usageCount));

			// Return updated variable object with recalculated usageCount
			return { ...variable, usageCount: adjustedUsageCount };
		});
	}, [values.styles, variables]);

	// console.log('values.styles', values.styles);

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		// If a complete variable is selected, only allow navigation and editing keys
		// But always allow backspace and delete to work normally for editing
		if (isCompleteVariable) {
			const allowedKeys = [
				'Backspace',
				'Delete',
				'ArrowLeft',
				'ArrowRight',
				'ArrowUp',
				'ArrowDown',
				'Home',
				'End',
				'Tab',
				'Escape',
			];
			if (!allowedKeys.includes(e.key)) {
				e.preventDefault(); // Prevent typing additional characters including spaces
			}
			// Let backspace and delete work normally - don't prevent default
		}
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const val = e.target.value;
		const previousValue = value;

		// If current value is a complete variable and user is trying to add more text, prevent it
		if (isCompleteVariable && val.length > previousValue.length) {
			return; // Don't allow additional text after a complete variable
		}

		// Update the field value
		handleChange(e);

		// Determine if we should show the dropdown for variable selection
		// Only show if:
		// 1. The value starts with @ (first character is @)
		// 2. AND it's not a normal text that was already typed before @
		const shouldShowDropdown =
			val.startsWith('@') &&
			(values.styles.length === 1 ||
				(values.styles[index].sections && values.styles.length > 1));

		if (shouldShowDropdown) {
			setOpen(true);
			// Set search query to everything after the @
			const searchText = val.slice(1);
			setSearchQuery(searchText);
		} else {
			setOpen(false);
			setSearchQuery('');
		}
	};

	const handleVariableSelect = (variable: { label: string }) => {
		if (!open) return;

		// Set only the variable, no additional text allowed
		setFieldValue(name, `@${variable.label}`);
		setOpen(false);
		setSearchQuery('');
	};

	const handleAddVariable = () => {
		setIsModalOpen(true);
	};

	return (
		<>
			<AddVariableModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onResponse={refetchVariables}
			/>
			<FormGroup
				label={lable}
				currentCharLength={value?.length || 0}
				charLength={value?.startsWith('@') ? undefined : charLength}
				isRequired={isRequired}
				className='w-100'
				id={restProps.id}
				style={restProps.style}
				onClick={restProps.onClick}>
				<Dropdown>
					<DropdownToggle hasIcon={false}>
						<Input
							className={value?.startsWith('@') ? 'text-primary' : ''}
							type='text'
							id={name}
							onChange={handleInputChange}
							onKeyDown={handleKeyDown}
							value={value}
							isValid={isValid}
							isTouched={touched}
							invalidFeedback={error}
							isValidMessage
							placeholder={placeholder}
							// autoComplete={inputProps?.autoComplete}
							autoFocus={inputProps?.autoFocus}
							disabled={inputProps?.disabled}
							readOnly={inputProps?.readOnly}
							maxLength={inputProps?.maxLength}
							autoCorrect='Off'
							autoComplete='Off'
							autoCapitalize='Off'
						/>
					</DropdownToggle>

					<DropdownMenu
						className={classNames('w-100', {
							'd-none': !open,
							'd-block': open,
						})}
						style={{ maxWidth: 265 }}>
						<VariableDropdown
							items={variableList}
							searchQuery={searchQuery}
							onSelect={handleVariableSelect}
							onCreateVariable={handleAddVariable}
						/>
					</DropdownMenu>
				</Dropdown>
			</FormGroup>
		</>
	);
};
