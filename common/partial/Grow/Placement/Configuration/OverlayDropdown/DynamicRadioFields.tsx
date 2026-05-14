import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';
import React, { useState, useEffect, useCallback } from 'react';
import { createUseStyles } from 'react-jss';

type Field = { name: string; label: string; checked?: boolean; disabled?: boolean };
type Section = {
	key: string;
	section: string;
	type: 'checkbox-group';
	hasParent: boolean;
	disabled?: boolean;
	fields: Field[];
	checked?: boolean;
};

type Props = {
	config: Section[];
	values?: Record<string, any>;
	onChange?: (val: Record<string, any>) => void;
	disabledSections?: string[];
};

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

export const DynamicRadioFields: React.FC<Props> = ({
	config,
	values,
	onChange,
	disabledSections,
}) => {
	const classes = useStyles();
	const [openItem, setOpenItem] = useState<string | null>(null);

	const buildInitialState = () => {
		const init: Record<string, any> = { activeSection: 'none' };

		config.forEach((section) => {
			if (section.fields && section.fields.length > 0) {
				init[section.key] = {};
				section.fields.forEach((f) => {
					init[section.key][f.name] = f.checked ?? false;
				});
			} else {
				init[section.key] = section.checked ?? false;
			}
		});

		init.none = true;
		return init;
	};

	const [formState, setFormState] = useState<Record<string, any>>(() => {
		const base = buildInitialState();
		return values && Object.keys(values).length > 0
			? { ...base, ...values, activeSection: Object.keys(values)[0] }
			: base;
	});

	const updateOnChange = useCallback(() => {
		if (!onChange) return;

		const activeKey = formState.activeSection;

		if (activeKey === 'none') {
			onChange({});
			return;
		}

		const activeSection = config.find((s) => s.key === activeKey);
		if (!activeSection) return;

		if (activeSection.fields && activeSection.fields.length > 0) {
			onChange({ [activeKey]: { ...formState[activeKey] } });
		} else {
			onChange({ [activeKey]: formState[activeKey] });
		}
	}, [config, formState, onChange]);

	useEffect(() => {
		updateOnChange();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formState]);

	const handleParentSelect = (sectionKey: string) => {
		setFormState((prev) => {
			const newState = { ...prev, activeSection: sectionKey, none: sectionKey === 'none' };

			// If section has children → check all by default
			const section = config.find((s) => s.key === sectionKey);
			if (section && section.fields && section.fields.length > 0) {
				// @ts-ignore
				newState[section.key] = {};
				section.fields.forEach((f) => {
					// @ts-ignore
					newState[section.key][f.name] = true;
				});
			}

			return newState;
		});

		// setFormState((prev) => ({
		// 	...prev,
		// 	activeSection: sectionKey,
		// 	none: sectionKey === 'none',
		// }));
		setOpenItem(sectionKey); // open when selected
	};

	const handleChildToggle = (section: Section, name: string) => {
		setFormState((prev) => {
			const currentSection = prev[section.key];
			const checkedCount = Object.values(currentSection).filter(Boolean).length;

			if (currentSection[name] && checkedCount === 1) {
				return prev;
			}

			return {
				...prev,
				[section.key]: {
					...currentSection,
					[name]: !currentSection[name],
				},
				activeSection: section.key,
				none: false,
			};
		});
		// keep accordion open
		setOpenItem(section.key);
	};

	const handleAccordionToggle = (sectionKey: string) => {
		if (sectionKey === 'none' || openItem === sectionKey) return;
		setOpenItem((prev) => (prev === sectionKey ? null : sectionKey));
	};

	return (
		<>
			{config.map((section) => {
				const hasChildren = section.fields && section.fields.length > 0;
				// const isActiveParent = openItem === section.key;
				const hasSectionDisabled =
					section.disabled || (disabledSections?.includes(section.key) ?? false);

				const showChildFields = openItem
					? openItem === section.key
					: formState.activeSection === section.key && hasChildren;

				return (
					<div
						role='button'
						tabIndex={0}
						className={`p-2 mb-1 border-radius-8 user-select-none ${classes.section}`}
						onClick={() => handleAccordionToggle(section.key)}
						aria-disabled={hasSectionDisabled}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								handleAccordionToggle(section.key);
							}
						}}>
						<div className='d-flex align-items-center'>
							<div className='d-flex flex-fill align-items-center gap-2'>
								{section.hasParent && (
									<input
										type='radio'
										name='parentSection'
										checked={formState.activeSection === section.key}
										onChange={() => handleParentSelect(section.key)}
										disabled={hasSectionDisabled}
										onClick={(e) => e.stopPropagation()}
										className={`w-16px h-16px m-0 form-check-input border border-gray-500 ${
											!hasSectionDisabled
												? 'cursor-pointer'
												: 'cursor-default'
										}`}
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
									icon={
										/* isActiveParent */
										showChildFields ? 'KeyboardArrowUp' : 'KeyboardArrowDown'
									}
								/>
							)}
						</div>

						{showChildFields && (
							<div className='d-flex flex-wrap gap-3 mt-2 px-4'>
								{section.fields.map((field) => {
									const currentSection = formState[section.key] || {};
									const checkedCount =
										Object.values(currentSection).filter(Boolean).length;
									const isLastChecked =
										currentSection[field.name] && checkedCount === 1;

									return (
										<label
											htmlFor={field.name}
											key={field.name}
											className={`d-flex align-items-center gap-2 ${
												hasSectionDisabled || field.disabled
													? 'text-gray-500'
													: ''
											}`}>
											<input
												type='checkbox'
												checked={currentSection[field.name] || false}
												onChange={() =>
													handleChildToggle(section, field.name)
												}
												disabled={hasSectionDisabled || isLastChecked}
												className='w-16px h-16px form-check-input m-0 border border-gray-500'
											/>
											{field.label}
										</label>
									);
								})}
							</div>
						)}
					</div>
				);
			})}
		</>
	);
};
