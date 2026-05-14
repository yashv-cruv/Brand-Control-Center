import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';
import classNames from 'classnames';
import React, { FC, useState, useEffect, useRef, ReactNode } from 'react';
import { createUseStyles } from 'react-jss';
import Tooltips from './bootstrap/Tooltips';
import ConfidenceBadge from './ConfidenceBadge';

const useStyles = createUseStyles({
	customSelect: {
		position: 'relative',
		cursor: 'pointer',
		// zIndex: 99,
	},
	selectedValue: {
		gap: '6px',
		padding: '6px 14px',
		backgroundColor: COLORS.gray100,
		// borderRadius: '12px 12px 12px 12px',
		width: '100%',
		minWidth: '180px',
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		border: `1px solid ${COLORS.gray100}`,
		boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
		'&.is-invalid': {
			border: '1px solid #f35421',
		},
		'&.is-disabled': {
			cursor: 'default',
			pointerEvents: 'none',
		},
	},
	optionsWrapper: {
		position: 'absolute',
		padding: '12px 3px 12px 12px',
		left: 0,
		maxHeight: '250px',
		overflow: 'hidden',
		overflowY: 'scroll',
		width: '100%',
		display: 'flex',
		flexDirection: 'column',
		gap: '4px',
		backgroundColor: 'white',
		border: '1px solid #E9E9EA',
		boxShadow: '0px 20px 40px 0px rgba(0, 0, 0, 0.1)',
		zIndex: 10,
		borderRadius: '16px',
	},
	customOption: {
		padding: '8px 12px',
		cursor: 'pointer',
		borderRadius: '8px',
		'&.active': {
			color: '#4D69FA',
			backgroundColor: COLORS.blue200,
		},
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
		'&.disabled': {
			opacity: '0.5',
			cursor: 'not-allowed !important',
			'&:hover': {
				backgroundColor: 'white',
			},
		},
	},
});

interface OptionType {
	value: string | number;
	label: string;
	icon?: string;
	disabled?: boolean;
	tooltip?: string;
	confidence?: number;
}

interface CustomSelectProps {
	className?: string;
	options: OptionType[];
	value: string | number;
	defaultValue?: string | number;
	onChange: (value: string | number) => void;
	onBlur?: () => void;
	placeholder: string;
	inputStyle?: React.CSSProperties;
	showSelected?: boolean;
	invalidFeedback?: any;
	badge?: { content: ReactNode; value: string };
	disabled?: boolean;
	borderRadius?: string;
	height?: string;
	isMatched?: boolean; // use for XML and JSON feed to show confidence badge
	matchPercentage?: number; // use for XML and JSON feed to show confidence badge
	dropdownMaxHeight?: string;
	optionMaxWidth?: number;
}

const CustomSelect: FC<CustomSelectProps> = ({
	className,
	options,
	value,
	defaultValue,
	onChange,
	onBlur,
	placeholder,
	inputStyle,
	showSelected = false,
	invalidFeedback,
	badge,
	disabled,
	borderRadius,
	height = 'auto',
	isMatched,
	matchPercentage,
	dropdownMaxHeight,
	optionMaxWidth,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [isAbove, setIsAbove] = useState(false); // New state to track if options should open above
	const [flashBorder, setFlashBorder] = useState(false);
	const prevIsMatchedRef = useRef<boolean | undefined>(undefined);
	const selectRef = useRef<HTMLDivElement | null>(null);
	const classes = useStyles();

	// flash border only for 2 sec if matched value from AI
	// use only for JSON and XML from DIrect import
	useEffect(() => {
		prevIsMatchedRef.current = isMatched;
		if (isMatched) {
			setFlashBorder(true);
			const timer = setTimeout(() => setFlashBorder(false), 2000);
			return () => clearTimeout(timer);
		}
		return undefined;
	}, [isMatched]);

	// Function to check available space and position the options accordingly
	useEffect(() => {
		const handlePosition = () => {
			if (selectRef.current) {
				const rect = selectRef.current.getBoundingClientRect();
				const windowHeight = window.innerHeight;

				// Calculate space above and below the select component
				const spaceBelow = windowHeight - rect.bottom;
				const spaceAbove = rect.top;

				// Toggle the dropdown position based on available space
				if (spaceBelow < 200 && spaceAbove > 200) {
					setIsAbove(true);
				} else {
					setIsAbove(false);
				}
			}
		};

		// Recalculate position whenever the dropdown opens
		if (isOpen) {
			handlePosition();
		}

		// Recalculate position on window resize
		window.addEventListener('resize', handlePosition);
		return () => window.removeEventListener('resize', handlePosition);
	}, [isOpen]);

	// Close dropdown if clicked outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};

		if (isOpen) {
			document.addEventListener('mousedown', handleClickOutside);
		} else {
			document.removeEventListener('mousedown', handleClickOutside);
		}

		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [isOpen]);

	useEffect(() => {
		if ((value === undefined || value === '') && defaultValue !== undefined) {
			onChange(defaultValue);
		}
	}, [value, defaultValue, onChange]);

	const handleOptionClick = (optionValue: string | number) => {
		onChange(optionValue);
		setIsOpen(false);
		if (onBlur) {
			onBlur();
		}
	};

	const handleMouseLeave = () => {
		setIsOpen(false); // Close dropdown on mouse leave
		if (isOpen && !value && onBlur) onBlur();
	};

	const currentOption = options.find((option) => option.value === value);

	return (
		<div
			className={classNames(classes.customSelect, className, { 'cursor-default': disabled })}
			ref={selectRef}
			onMouseLeave={handleMouseLeave}>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
			<div
				className={classNames(classes.selectedValue, {
					'is-invalid': invalidFeedback,
					'is-disabled bg-gray-200': disabled,
					'border border-primary': flashBorder,
				})}
				onClick={() => setIsOpen(!isOpen)}
				style={{
					...inputStyle,
					borderRadius: borderRadius || '12px 12px 12px 12px',
					height: `${height}px`,
				}}>
				<span
					className='d-flex align-items-center justify-content-start gap-2 flex-grow-1'
					style={{
						maxWidth: optionMaxWidth ?? 'auto',
					}}>
					{currentOption?.icon && (
						<Icon
							icon={currentOption?.icon ?? ''}
							size='lg'
							className='flex-shrink-0'
						/>
					)}
					<span
						className={classNames(
							`text-overflow-clamp-1 fw-medium  ${
								currentOption?.label ? 'text-black' : 'text-gray-500'
							}`,
						)}>
						{currentOption?.label ?? placeholder}
					</span>
				</span>
				<div className='d-flex align-items-center gap-2'>
					{/* for XML and JSON */}
					{matchPercentage && (
						<ConfidenceBadge confidence={matchPercentage} className='flex-shrink-0' />
					)}
					{/* for XML and JSON */}
					{isMatched && <Icon icon='CheckCircle' color='success' size='lg' />}

					<Icon icon='KeyboardArrowDown' size='lg' className='flex-shrink-0' />
				</div>
			</div>
			{isOpen && (
				<ul
					className={classNames(classes.optionsWrapper, 'list-unstyled')}
					style={{
						top: isAbove ? 'auto' : '100%',
						bottom: isAbove ? '100%' : 'auto',
						marginTop: '0px',
						marginBottom: isAbove ? '1px' : '0',
						...(dropdownMaxHeight && { maxHeight: dropdownMaxHeight }),
					}}>
					{options.map((option) => {
						const listItem = (
							// eslint-disable-next-line jsx-a11y/click-events-have-key-events
							<li
								key={option.value}
								className={classNames(
									'd-flex align-items-center gap-3',
									classes.customOption,
									{
										active: showSelected && value === option.value,
										'justify-content-between': badge?.value,
										disabled: option.disabled,
									},
								)}
								onClick={() => {
									if (option.disabled) {
										return;
									}
									handleOptionClick(option.value);
								}}
								role='option'
								aria-selected={option.value === value}>
								<div className='d-flex justify-content-between align-items-center w-100'>
									{/* eslint-disable-next-line react/jsx-no-useless-fragment */}
									<div className='d-flex align-items-center w-100 gap-2'>
										<Icon
											icon={option.icon ?? ''}
											size='lg'
											className='flex-shrink-0'
										/>
										{option.label}
									</div>

									{/* for XML and JSON */}
									{option?.confidence ? (
										<ConfidenceBadge
											confidence={option?.confidence}
											className='flex-shrink-0'
										/>
									) : null}
								</div>
							</li>
						);

						// If the option is disabled and has a tooltip, wrap it in a Tooltips component
						if (option.disabled && option.tooltip) {
							return (
								<Tooltips key={option.value} title={option.tooltip} placement='top'>
									{listItem}
								</Tooltips>
							);
						}

						return listItem;
					})}
				</ul>
			)}

			{invalidFeedback && <small className='text-danger'>{invalidFeedback}</small>}
		</div>
	);
};

export default CustomSelect;
