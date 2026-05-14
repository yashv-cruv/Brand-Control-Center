import React, { useState, useEffect, useCallback } from 'react';
import { createUseStyles } from 'react-jss';
// import { isEqual } from 'lodash';
import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';

type Field = { name: string; label: string; checked?: boolean; disabled?: boolean };
type Section = {
	key: string;
	section: string;
	type: 'checkbox-group' | 'radio-group';
	fields?: Field[];
	hasParent?: boolean;
	disabled?: boolean;
	checked?: boolean; // for single option section
};

interface Props {
	config: Section[];
	values?: Record<string, any>; // external values override
	onChange?: (values: Record<string, any>) => void;
	disabledSections?: string[];
}

const useStyles = createUseStyles({
	section: {
		'&:hover': {
			backgroundColor: COLORS.blue200,
			'& p': {
				color: COLORS.primary,
			},
		},
		'&[aria-disabled="true"]': {
			cursor: 'default !important',
		},
	},
});

export const DynamicFields: React.FC<Props> = ({ config, values, onChange, disabledSections }) => {
	const classes = useStyles();
	const [openItem, setOpenItem] = useState<number | null>(null);

	// Build initial state from config
	const buildInitialState = () => {
		const init: Record<string, any> = {};

		config.forEach((section) => {
			if (section.fields && section.fields.length > 0) {
				if (section.type === 'radio-group') {
					// pick first checked field or null
					const selected = section.fields.find((f) => f.checked)?.name || null;
					init[section.key] = selected;
				} else {
					init[section.key] = {};
					section.fields.forEach((f) => {
						init[section.key][f.name] = f.checked ?? false;
					});
				}
			} else {
				// single option section
				init[section.key] = section.checked ?? false;
			}
		});

		return init;
	};

	const [formState, setFormState] = useState<Record<string, any>>(() => {
		const base = buildInitialState();
		return values ? { ...base, ...values } : base;
	});

	// Sync external values if updated
	// useEffect(() => {
	// 	if (values) {
	// 		setFormState((prev) => ({ ...prev, ...values }));
	// 	}
	// }, [values]);

	// useEffect(() => {
	// 	if (values && !isEqual(values, formState)) {
	// 		setFormState((prev) => ({ ...prev, ...values }));
	// 	}
	// 	// eslint-disable-next-line react-hooks/exhaustive-deps
	// }, [values]);

	const updateOnChange = useCallback(() => {
		const buildGroupedValues = () => {
			const grouped: Record<string, any> = {};
			config.forEach((section) => {
				if (!section.fields || section.fields.length === 0) {
					// single toggle section
					grouped[section.key] = formState[section.key];
				} else if (section.type === 'checkbox-group') {
					grouped[section.key] = { ...formState[section.key] };
				} else if (section.type === 'radio-group') {
					grouped[section.key] = formState[section.key];
				}
			});

			return grouped;
		};
		if (onChange) onChange(buildGroupedValues());
	}, [config, formState, onChange]);

	// Send values to parent
	useEffect(() => {
		updateOnChange();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formState]);

	const handleChildToggle = (section: Section, name: string) => {
		setFormState((prev) => ({
			...prev,
			[section.key]: {
				...prev[section.key],
				[name]: !prev[section.key][name],
			},
		}));
	};

	const handleParentToggle = (section: Section) => {
		if (!section.fields || section.fields.length === 0) {
			// single option toggle
			setFormState((prev) => ({
				...prev,
				[section.key]: !prev[section.key],
			}));
			return;
		}

		if (section.type === 'checkbox-group') {
			const allChecked = Object.values(formState[section.key]).every(Boolean);
			const updated: Record<string, any> = {};
			section.fields.forEach((f) => {
				updated[f.name] = !allChecked;
			});
			setFormState((prev) => ({
				...prev,
				[section.key]: updated,
			}));
		} else if (section.type === 'radio-group') {
			const selected = formState[section.key];
			setFormState((prev) => ({
				...prev,
				[section.key]: selected ? null : section.fields![0].name,
			}));
		}
	};

	const handleAccordionToggle = (idx: number) => {
		setOpenItem((prev) => (prev === idx ? null : idx));
	};

	return config.map((section, idx) => {
		const hasChildren = section.fields && section.fields.length > 0;

		let allChecked = false;
		if (!hasChildren) {
			allChecked = formState[section.key]; // single toggle
		} else if (section.type === 'radio-group') {
			allChecked = Boolean(formState[section.key]);
		} else {
			allChecked = Object.values(formState[section.key]).every(Boolean);
		}

		const someChecked =
			hasChildren &&
			section.type === 'checkbox-group' &&
			Object.values(formState[section.key]).some(Boolean) &&
			!allChecked;

		const hasSectionDisabled =
			section.disabled || (disabledSections?.includes(section.key) ?? false);

		return (
			<div
				key={section.key}
				role='button'
				tabIndex={idx}
				onClick={() => handleAccordionToggle(idx)}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						handleAccordionToggle(idx);
					}
				}}
				className={`p-2 mb-1 border-radius-8 ${classes.section}`}
				aria-disabled={hasSectionDisabled}>
				<div className='d-flex align-items-center'>
					<div className='d-flex flex-fill align-items-center gap-2'>
						{section.hasParent && (
							<input
								type='checkbox'
								checked={allChecked}
								ref={(el) => {
									if (el) el.indeterminate = Boolean(someChecked);
								}}
								disabled={hasSectionDisabled}
								onClick={(e) => e.stopPropagation()}
								onChange={() => handleParentToggle(section)}
								className='w-16px h-16px m-0 form-check-input'
							/>
						)}
						<p
							className={`font-semibold m-0 wb-break-all text-overflow-clamp-1 ${
								hasSectionDisabled ? 'text-gray-500' : ''
							}`}>
							{section.section}
						</p>
					</div>

					{hasChildren && (
						<Icon
							className='text-gray-600'
							size='lg'
							icon={openItem === idx ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
						/>
					)}
				</div>

				{openItem === idx && hasChildren && (
					<div className='d-flex flex-wrap gap-3 mt-2 px-4'>
						{section.fields!.map((field) => (
							<label
								htmlFor={field.name}
								key={field.name}
								className={`d-flex align-items-center gap-2 ${
									hasSectionDisabled || field.disabled ? 'text-gray-500' : ''
								}`}>
								<input
									className='w-16px h-16px form-check-input m-0'
									id={field.name}
									type={section.type === 'radio-group' ? 'radio' : 'checkbox'}
									name={
										section.type === 'radio-group'
											? section.section
											: field.name
									}
									checked={
										section.type === 'radio-group'
											? formState[section.key] === field.name
											: formState[section.key][field.name]
									}
									disabled={hasSectionDisabled || field.disabled}
									onChange={() => {
										if (section.type === 'radio-group') {
											setFormState((prev) => ({
												...prev,
												[section.key]: field.name,
											}));
										} else {
											handleChildToggle(section, field.name);
										}
									}}
								/>
								{field.label}
							</label>
						))}
					</div>
				)}
			</div>
		);
	});
};
