import React, { useState, useRef, useEffect } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';
import { COLORS } from '@styles/colors';
import { TRole } from './type';

interface Props {
	selected: string; // Selected Role Name (View Only)
	isDefault?: boolean;
	onChange?: (val: TRole) => void;
	roles: TRole[];
	isNewCreate?: boolean;
	permission?: string;
	createRolePath?: string;
	onCreateRole?: () => void;
}

const useStyles = createUseStyles({
	dropDown: {
		maxHeight: '250px',
		overflowY: 'auto',
	},
	option: {
		display: 'flex',
		margin: '5px 10px',
		padding: '8px 12px',
		cursor: 'pointer',
		borderRadius: 8,
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
	selected: {
		backgroundColor: COLORS.primary,
		color: '#ffffff',
		'&:hover': {
			backgroundColor: COLORS.primary,
		},
	},
	bottomButton: {
		position: 'sticky',
		bottom: 0,
	},
});

const RoleDropdown: React.FC<Props> = ({
	selected,
	isDefault,
	onChange,
	roles,
	isNewCreate = true,
	permission,
	createRolePath,
	onCreateRole,
}) => {
	const classes = useStyles();
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);

	// Close on outside click
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	// Handle keyboard close (optional enhancement)
	const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'Escape') {
			setIsOpen(false);
		}
	};

	return (
		<div className='position-relative' ref={dropdownRef}>
			<button
				disabled={!hasPermission(permission ?? '', ['create', 'edit'], true)}
				type='button'
				onClick={() => setIsOpen((prev) => !prev)}
				className='form-select text-start w-100 text-truncate'
				aria-haspopup='listbox'
				aria-expanded={isOpen}>
				{selected || 'Select'}{' '}
				{isDefault && (
					<Tooltips
						title='You can’t change default roles'
						placement='top'
						className='mb-3'>
						<Icon icon='info' size='lg' className='text-gray-600' />
					</Tooltips>
				)}
			</button>

			{isOpen && (
				<div
					className='position-absolute w-100 z-2 mt-2 bg-white border rounded shadow'
					role='listbox'
					tabIndex={-1}
					onKeyDown={handleKeyDown}>
					<div className={classes.dropDown}>
						{roles.map((role) => (
							<div
								key={role?._id}
								role='option'
								tabIndex={0}
								onClick={() => {
									onChange?.(role);
									setIsOpen(false);
								}}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										onChange?.(role);
										setIsOpen(false);
									}
								}}
								className={classNames('text-gray-900', classes.option, {
									[classes.selected]: selected === role?.role,
								})}
								aria-selected={selected === role?.role}>
								<span className='flex-shrink-0 me-1'>{role?.role}</span>
								{role?.description && (
									<span className='text-truncate'>- [{role?.description}]</span>
								)}
							</div>
						))}
					</div>
					{isNewCreate && (
						<Button
							color='primary'
							className={classNames(
								'bg-white shadow-none w-100 text-start py-3 px-3 text-gray-900',
								classes.bottomButton,
							)}
							isLink
							tag='a'
							to={createRolePath}
							onClick={onCreateRole}>
							<Icon
								icon='Add'
								size='2x'
								className='bg-primary-subtle text-primary border-radius-6 me-2'
							/>
							Create a new role
						</Button>
					)}
				</div>
			)}
		</div>
	);
};

export default RoleDropdown;
