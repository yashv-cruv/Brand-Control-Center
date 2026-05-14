import React, { useRef } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { hasPermission } from '@common/function/permissionUtils';
import { COLORS } from '@styles/colors';

type TRole = {
	role: string;
	description: string;
	is_default: boolean;
	_id: string;
	created_at: string;
	updated_at: string;
	no_of_users: number;
};

type TableRoleDropdownProps = {
	roles: TRole[];
	selectedRole: { role: string; role_id: string };
	onSelect: (_id: string) => void;
	isProcessing: boolean;
};

const useStyles = createUseStyles({
	dropDown: {
		listStyle: 'none',
		width: '210px',
		minHeight: '125px',
		maxHeight: '150px',
		overflowY: 'auto',

		'&::-webkit-scrollbar': {
			width: '4px !important',
		},
	},
	option: {
		margin: '5px 10px',
		padding: '8px 12px',
		cursor: 'pointer',
		color: COLORS.gray900,
		borderRadius: 8,
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
});

const TableRoleDropdown: React.FC<TableRoleDropdownProps> = ({
	roles,
	selectedRole,
	onSelect,
	isProcessing,
}) => {
	const classes = useStyles();
	const dropdownRef = useRef<HTMLDivElement | null>(null);
	const [isOpen, setIsOpen] = React.useState(false);

	React.useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	return (
		<div ref={dropdownRef} className='position-relative inline-block w-40 text-left'>
			<Button
				isLink
				onClick={() => {
					if (
						hasPermission('manage_brand_users', 'edit') &&
						selectedRole.role !== 'Owner'
					) {
						setIsOpen(!isOpen);
					}
				}}
				className='p-0 text-gray-900 fw-medium text-nowrap'>
				{selectedRole.role}
				{isProcessing ? (
					<Spinner inButton isSmall color='primary' className='ms-2' />
				) : (
					selectedRole.role !== 'Owner' &&
					hasPermission('manage_brand_users', 'edit') && (
						<Icon
							size='2x'
							className='text-gray-600'
							icon={isOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
						/>
					)
				)}
			</Button>

			{isOpen && (
				<ul
					className={classNames(
						'bg-white border border-radius-12 z-1 p-0 position-absolute shadow-sm',
						classes.dropDown,
					)}>
					{roles
						.filter((role) => role.role !== 'Owner')
						.map((role) => (
							<li
								key={role._id}
								role='option'
								aria-selected={selectedRole.role_id === role._id}
								tabIndex={0}
								onClick={() => {
									onSelect(role._id);
									setIsOpen(false);
								}}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										onSelect(role._id);
										setIsOpen(false);
									}
								}}
								className={classNames(classes.option, {
									'bg-primary text-white': selectedRole.role_id === role._id,
								})}>
								{role.role}{' '}
								{selectedRole.role_id === role._id && (
									<Icon icon='Check' size='lg' className='float-end text-white' />
								)}
							</li>
						))}
				</ul>
			)}
		</div>
	);
};

export default TableRoleDropdown;
