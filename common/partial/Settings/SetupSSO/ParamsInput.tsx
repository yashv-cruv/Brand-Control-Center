import React, { useRef } from 'react';
import classNames from 'classnames';
// @ts-ignore
import TagsInput from 'react-tagsinput';
import { inputFieldStyles } from '@common/partial/Settings/SsoConfiguration/styles';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { sanitizeInput } from '@components/bootstrap/utils';

// Return single error message if more than one strings are equal
const checkIfAllStringsAreSame = (arr: string | string[] | undefined) => {
	if (typeof arr !== 'string' && typeof arr !== 'undefined') {
		// Filter out null or non-string values from the array
		const filteredArr = arr.filter((item) => typeof item === 'string');

		// Check if all strings in the filtered array are the same
		const firstString = filteredArr[0];
		const allSame = filteredArr.every((item) => item === firstString);

		// Return the string if all are the same, otherwise return null
		return allSame ? firstString : null;
	}

	return arr;
};

const ParamsInput = ({
	id,
	values,
	setFieldValue,
	invalidFeedback,
	setFieldTouched,
	nonRemovableTags = [],
}: {
	id: string;
	values: { [key: string]: any };
	setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
	invalidFeedback: string | string[] | undefined;
	setFieldTouched: (field: string, arg: boolean) => void;
	nonRemovableTags?: string[];
}) => {
	const childRef = useRef<any>(null); // Ensure to set proper ref type
	const styles = inputFieldStyles();

	const pasteSplit = (data: string): string[] => {
		const separators = ['::'];
		return data.split(new RegExp(separators.join('|'))).map((d) => d.trim());
	};

	const renderInput = ({
		onChange,
		value,
		...other
	}: {
		onChange: React.ChangeEventHandler<HTMLInputElement>;
		value: string;
		[key: string]: any;
	}): JSX.Element => {
		const handleSanitizedChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
			const sanitizedValue = sanitizeInput(event.target.value);
			// Create a new event with sanitized value
			const newEvent = {
				...event,
				target: {
					...event.target,
					value: sanitizedValue,
				},
			};
			onChange(newEvent);
		};

		return <input type='text' onChange={handleSanitizedChange} value={value} {...other} />;
	};

	const onChangeInput = (tag: string): void => {
		if (tag.endsWith('::')) {
			tag = tag.substring(0, tag.length - 2);
			if (childRef.current) {
				// @ts-ignore
				childRef.current.accept();
			}
		}
	};

	return (
		<div
			className={classNames('topics-keywords', styles.paramsInput, {
				'is-invalid': invalidFeedback,
				disabled: isReadOnlyField('sso'),
			})}>
			<TagsInput
				ref={childRef}
				value={values[id]}
				onChange={(newTags: string[]) => {
					const sanitizedTags = newTags.map((tag) => sanitizeInput(tag));
					const updatedTags = [
						...nonRemovableTags.map((tag) => sanitizeInput(tag)),
						...sanitizedTags.filter((tag) => !nonRemovableTags.includes(tag)),
					];
					setFieldValue(id, updatedTags);
				}}
				addOnPaste
				onChangeInput={(tag: string) => onChangeInput(sanitizeInput(tag))}
				renderInput={(inputProps: any) =>
					renderInput({
						...inputProps,
						placeholder: 'Enter Params',
						onBlur: () => {
							inputProps.onBlur();
							setFieldTouched(id, true);
						},
						name: id,
						id,
					})
				}
				disabled={isReadOnlyField('sso')}
				pasteSplit={(data: string) => pasteSplit(sanitizeInput(data))}
				renderTag={(props: any) => {
					const { tag, key, disabled, onRemove, getTagDisplayValue, ...other } = props;
					return (
						<span
							key={key}
							className={classNames(other.className, {
								'no-remove': nonRemovableTags.includes(tag),
							})}>
							{getTagDisplayValue(tag)}
							{!nonRemovableTags.includes(tag) && (
								// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions, jsx-a11y/anchor-is-valid, jsx-a11y/anchor-has-content
								<a
									className={other.classNameRemove}
									onClick={(e) => {
										e.preventDefault();
										onRemove(key);
									}}
								/>
							)}
						</span>
					);
				}}
			/>
			{id && (
				<span className='text-danger d-inline-block small mt-2'>
					{checkIfAllStringsAreSame(invalidFeedback)}
				</span>
			)}
		</div>
	);
};

export default ParamsInput;
