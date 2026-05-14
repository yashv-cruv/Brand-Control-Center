import React, { useState, useRef, useCallback, useEffect } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import Icon from '@components/icon/Icon';
import Checks from '@components/bootstrap/forms/Checks';
import useEventOutside from '@hooks/useEventOutside';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';

const useStyles = createUseStyles({
	environmentSelector: {
		position: 'relative',
		cursor: 'pointer',
	},
	selectedValue: {
		gap: '6px',
		padding: '6px 14px',
		backgroundColor: '#F8F9FA',
		borderRadius: '0px 12px 12px 0px',
		width: '100%',
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		border: '1px solid #E9E9EA',
		borderLeft: 'none',
		boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
		'&.disabled': {
			backgroundColor: '#F5F5F5',
			cursor: 'not-allowed',
			opacity: 0.6,
			'& $selectedText': {
				color: '#9CA3AF',
			},
		},
	},
	dropdownWrapper: {
		position: 'absolute',
		top: '100%',
		left: 0,
		right: 0,
		marginTop: '4px',
		backgroundColor: 'white',
		border: '1px solid #E9E9EA',
		borderRadius: '16px',
		boxShadow: '0px 20px 40px 0px rgba(0, 0, 0, 0.1)',
		zIndex: 10,
		padding: '12px',
	},
	radioOption: {
		margin: '4px 0',
		borderRadius: '8px',
		'& label': {
			margin: 0,
			cursor: 'pointer',
			padding: '8px',
			borderRadius: '8px',
			display: 'flex',
			alignItems: 'center',
			gap: '8px',
		},
		'&:hover, &.is-hovered, &.is-selected': {
			backgroundColor: '#E0E7FF',
			'& label': {
				backgroundColor: 'transparent',
			},
			'& $optionLabel': {
				color: '#4D69FA',
			},
		},
	},
	customOptionGroup: {
		margin: '4px 0',
		borderRadius: '8px',
		'&:hover, &.is-hovered, &.is-selected': {
			backgroundColor: '#E0E7FF',
			'& $radioOption, & $subOption': {
				backgroundColor: 'transparent',
				'& label': {
					backgroundColor: 'transparent',
				},
				'& $optionLabel': {
					color: '#4D69FA',
				},
			},
		},
	},
	subOption: {
		paddingLeft: '32px',
		'& label': {
			margin: 0,
			cursor: 'pointer',
			padding: '0px 8px 8px 8px',
			borderRadius: '8px',
			display: 'flex',
			alignItems: 'center',
			gap: '8px',
		},
		'&:hover': {
			'& label': {
				backgroundColor: '#E0E7FF',
			},
			'& $optionLabel': {
				color: '#4D69FA',
			},
		},
	},
	optionLabel: {
		fontSize: '14px',
		fontWeight: 500,
		color: '#374151',
	},
	selectedText: {
		fontSize: '14px',
		fontWeight: 500,
		color: '#374151',
	},
});

interface EnvironmentSelectorProps {
	value: {
		environment_type: 'global' | 'specific';
		environment?: 'web' | 'app';
	};
	onChange: (value: {
		environment_type: 'global' | 'specific';
		environment?: 'web' | 'app';
	}) => void;
	className?: string;
	disabled?: boolean;
}

const EnvironmentSelector: React.FC<EnvironmentSelectorProps> = ({
	value,
	onChange,
	className,
	disabled,
}) => {
	const classes = useStyles();
	const [isOpen, setIsOpen] = useState(false);
	const [hoveredSection, setHoveredSection] = useState<'global' | 'custom' | null>(null);
	const [isChangeEnvModalOpen, setIsChangeEnvModalOpen] = useState(false);
	const [pendingSelection, setPendingSelection] = useState<{
		environment_type: 'global' | 'specific';
		environment?: 'web' | 'app';
	} | null>(null);
	const selectRef = useRef<null>(null);

	// Clicking outside to close
	const closeMenu = useCallback(() => {
		if (isOpen !== null && !!setIsOpen) {
			setIsOpen(false);
		}
	}, [isOpen, setIsOpen]);

	useEventOutside(selectRef, 'mousedown', closeMenu);

	// Close dropdown when component becomes disabled
	useEffect(() => {
		if (disabled && isOpen) {
			setIsOpen(false);
		}
	}, [disabled, isOpen]);

	// Helper function to check if switching between global and custom
	const isEnvironmentTypeSwitching = (newSelection: {
		environment_type: 'global' | 'specific';
		environment?: 'web' | 'app';
	}) => {
		return value.environment_type !== newSelection.environment_type;
	};

	// Helper function to apply the environment change
	const applyEnvironmentChange = (newSelection: {
		environment_type: 'global' | 'specific';
		environment?: 'web' | 'app';
	}) => {
		onChange(newSelection);
		setIsOpen(false);
		setPendingSelection(null);
	};

	// Helper function to show confirmation modal
	const showConfirmationModal = (newSelection: {
		environment_type: 'global' | 'specific';
		environment?: 'web' | 'app';
	}) => {
		setPendingSelection(newSelection);
		setIsChangeEnvModalOpen(true);
	};

	// Helper function to get dynamic modal config
	const getChangeEnvironmentModalConfig = () => {
		const fromEnvironment = value.environment_type === 'global' ? 'global' : 'custom';
		return {
			...modalConfigs.changeEnvironment,
			message: `Your current configurations for ${fromEnvironment} will be discarded. Are you sure you want to go ahead with this?`,
		};
	};

	const handleGlobalSelect = () => {
		const newSelection = { environment_type: 'global' as const };

		if (isEnvironmentTypeSwitching(newSelection)) {
			showConfirmationModal(newSelection);
		} else {
			applyEnvironmentChange(newSelection);
		}
	};

	const handleCustomSelect = () => {
		// Default to 'web' when Custom is selected
		const newSelection = { environment_type: 'specific' as const, environment: 'web' as const };

		if (isEnvironmentTypeSwitching(newSelection)) {
			showConfirmationModal(newSelection);
		} else {
			applyEnvironmentChange(newSelection);
		}
	};

	const handleSubEnvironmentSelect = (environment: 'web' | 'app') => {
		const newSelection = { environment_type: 'specific' as const, environment };

		// Sub-environment selection within custom doesn't trigger modal since it's not switching types
		applyEnvironmentChange(newSelection);
	};

	const handleKeyDown = (event: React.KeyboardEvent, action: () => void) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			action();
		}
	};

	const handleMouseEnter = (section: 'global' | 'custom') => {
		setHoveredSection(section);
	};

	const handleMouseLeave = () => {
		setHoveredSection(null);
	};

	const isGlobalSelected = value.environment_type === 'global';
	const isCustomSelected = value.environment_type === 'specific';
	const isWebSelected = isCustomSelected && value.environment === 'web';
	const isAppSelected = isCustomSelected && value.environment === 'app';

	const getDisplayValue = () => {
		if (value.environment_type === 'global') return 'Global';
		if (value.environment_type === 'specific' && value.environment) {
			return value.environment === 'web' ? 'Web' : 'App';
		}
		return 'Select Environment';
	};

	return (
		<div className={classNames(classes.environmentSelector, className)} ref={selectRef}>
			{/* Selected Value Display */}
			<div
				className={classNames(classes.selectedValue, { disabled })}
				onClick={() => !disabled && setIsOpen(!isOpen)}
				onKeyDown={(e) => !disabled && handleKeyDown(e, () => setIsOpen(!isOpen))}
				role='button'
				aria-haspopup='listbox'
				aria-expanded={isOpen}
				aria-disabled={disabled}
				tabIndex={disabled ? -1 : 0}>
				<span className={classes.selectedText}>{getDisplayValue()}</span>
				<Icon icon='KeyboardArrowDown' size='lg' className='flex-shrink-0' />
			</div>

			{/* Dropdown Options */}
			{isOpen && !disabled && (
				<div className={classes.dropdownWrapper}>
					{/* Global Option */}
					<div
						className={classNames(classes.radioOption, {
							'is-hovered': hoveredSection === 'global' && !isGlobalSelected,
							'is-selected': isGlobalSelected,
						})}
						onMouseEnter={() => handleMouseEnter('global')}
						onMouseLeave={handleMouseLeave}>
						<label htmlFor='env-global' className='d-flex align-items-center gap-2'>
							<Checks
								type='radio'
								id='env-global'
								value='global'
								name='environment-type'
								checked={isGlobalSelected ? 'global' : false}
								onChange={handleGlobalSelect}
								className='w-16px h-16px'
								isFormCheckInput
							/>
							<span className={classes.optionLabel}>Global</span>
						</label>
					</div>

					{/* Custom Environment Option Group */}
					<div
						className={classNames(classes.customOptionGroup, {
							'is-hovered': hoveredSection === 'custom' && !isCustomSelected,
							'is-selected': isCustomSelected,
						})}
						onMouseEnter={() => handleMouseEnter('custom')}
						onMouseLeave={handleMouseLeave}>
						{/* Custom Option Header */}
						<div className={classes.radioOption}>
							<label
								htmlFor='env-environment'
								className='d-flex align-items-center gap-2'>
								<Checks
									type='radio'
									id='env-environment'
									value='specific'
									name='environment-type'
									checked={isCustomSelected ? 'specific' : false}
									onChange={handleCustomSelect}
									className='w-16px h-16px'
									isFormCheckInput
								/>
								<span className={classes.optionLabel}>Custom</span>
							</label>
						</div>

						{/* Web and App Sub-options - Side by Side */}
						<div className={classNames(classes.subOption)}>
							<div className='d-flex gap-2'>
								<label
									htmlFor='env-web'
									className='d-flex align-items-center gap-2'>
									<Checks
										type='radio'
										id='env-web'
										value='web'
										name='environment-subtype'
										checked={isWebSelected ? 'web' : false}
										onChange={() => handleSubEnvironmentSelect('web')}
										className='w-16px h-16px'
										isFormCheckInput
									/>
									<span className={classes.optionLabel}>Web</span>
								</label>
								<label
									htmlFor='env-app'
									className='d-flex align-items-center gap-2'>
									<Checks
										type='radio'
										id='env-app'
										value='app'
										name='environment-subtype'
										checked={isAppSelected ? 'app' : false}
										onChange={() => handleSubEnvironmentSelect('app')}
										className='w-16px h-16px'
										isFormCheckInput
									/>
									<span className={classes.optionLabel}>App</span>
								</label>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Environment Change Confirmation Modal */}
			<GenericModal
				isOpen={isChangeEnvModalOpen}
				config={getChangeEnvironmentModalConfig()}
				onClose={() => {
					setIsChangeEnvModalOpen(false);
					setPendingSelection(null);
				}}
				onProceed={() => {
					if (pendingSelection) {
						applyEnvironmentChange(pendingSelection);
						setIsChangeEnvModalOpen(false);
					}
				}}
			/>
		</div>
	);
};

export default EnvironmentSelector;
