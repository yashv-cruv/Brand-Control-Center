import React, { useCallback, useRef, useState } from 'react';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import { hasPermission } from '@common/function/permissionUtils';
import { COLORS } from '@styles/colors';
import classNames from 'classnames';
import useEventOutside from '@hooks/useEventOutside';

const useStyles = createUseStyles({
	dropdownMenu: {
		top: '110%',
		minWidth: 240,
	},
	dropdownItem: {
		padding: '8px 8px',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		color: COLORS.gray600,
		transition: 'background 0.2s ease',
		position: 'relative',
		borderRadius: 8,
		'&:hover': {
			background: COLORS.blue200,
			color: COLORS.primary,
		},
		'&[aria-disabled="true"]': {
			opacity: 0.5, // Set opacity to 50%
			pointerEvents: 'none', // Disable hover events when aria-disabled is true
		},
		'&[aria-disabled="true"]:hover': {
			background: 'none', // Prevent hover effect when disabled
			color: COLORS.gray600, // Keep the text color unchanged
		},
	},
	dropdownItemDanger: {
		extend: 'dropdownItem',
		color: COLORS.danger,
		'&:hover': {
			background: COLORS.cerise200,
		},
	},
	submenu: {
		top: 0,
		right: '100%',
		transform: 'translateX(0px)',
		minWidth: 290,
	},
	subMenuCover: {
		top: 0,
		right: '100%',
		transform: 'translateX(0px)',
		minWidth: 270,
	},
});

interface ActionButtonProps {
	variant: 'sectionTitle' | 'style';
	onDelete: () => void;
	onInputImage?: (e: React.ChangeEvent<HTMLInputElement>, type: 'thumbnail' | 'cover') => void;
	onAddGenerative?: (type: 'thumbnail' | 'cover') => void;
}

const renderSubmenu = (
	label: string,
	subItemsLable: string,
	type: 'thumbnail' | 'cover',
	open: string | null,
	setOpen: React.Dispatch<React.SetStateAction<string | null>>,
	classes: ReturnType<typeof useStyles>,
	onInputImage?: (e: React.ChangeEvent<HTMLInputElement>, type: 'thumbnail' | 'cover') => void,
	submenuClassName?: string,
	onAddGenerative?: (type: 'thumbnail' | 'cover') => void,
	disabled?: boolean,
) => {
	return (
		<div
			className={`position-relative ${disabled ? 'cursor-default' : ''}`}
			role='button'
			tabIndex={0}
			onClick={() => {
				if (disabled) return;
				setOpen(type);
			}}
			onKeyDown={() => null}>
			<div className={classes.dropdownItem} aria-disabled={disabled}>
				<span className='fs-14px'>
					<Icon icon='Image' size='2x' className='fs-23px me-2' />
					Add {label}
				</span>
				<Icon icon='ArrowForwardIos' />
			</div>

			{open === type && (
				<div
					className={classNames(
						'd-flex flex-column px-4 position-absolute z-1',
						submenuClassName,
					)}>
					<div className='bg-white border-gray-300 shadow border-radius-12 p-2'>
						<div className={classes.dropdownItem}>
							<span className='fs-14px'>
								<Icon icon='Upload' size='2x' className='fs-23px me-2' />
								Upload {subItemsLable}
							</span>
							<input
								className='w-100 position-absolute start-0 opacity-0 h-35px cursor-pointer'
								type='file'
								accept='image/png, image/jpeg, image/jpg'
								title={`upload ${type} image`}
								onChange={(e) => onInputImage?.(e, type)}
							/>
						</div>
						<Button
							className={classes.dropdownItem}
							onClick={() => onAddGenerative?.(type)}>
							<span className='fw-normal fs-14px'>
								<Icon icon='Image' size='2x' className='fs-23px me-2' />
								Add Generative {subItemsLable}
							</span>
						</Button>
					</div>
				</div>
			)}
		</div>
	);
};

const ActionButton: React.FC<ActionButtonProps> = ({
	onDelete,
	variant,
	onInputImage,
	onAddGenerative,
}) => {
	const classes = useStyles();
	const [open, setOpen] = useState(false);
	const [showSubmenu, setShowSubmenu] = useState<string | null>(null);
	const dropdownRef = useRef<HTMLDivElement>(null);

	const closeMenu = useCallback(() => {
		if (open !== null && !!setOpen) {
			setOpen(false);
			setShowSubmenu(null);
		}
	}, [open, setOpen, setShowSubmenu]);

	// @ts-ignore
	useEventOutside(dropdownRef, 'mousedown', closeMenu);

	if (variant === 'sectionTitle') {
		return (
			<div className='position-relative' ref={dropdownRef}>
				<Button color='primary' className='px-2' isLight onClick={() => setOpen(!open)}>
					<Icon icon='MoreHoriz' className='fs-19px' />
				</Button>

				{open && (
					<div
						className={classNames(
							'bg-white border-radius-12 d-flex flex-column p-3 position-absolute shadow z-1 border-gray-300 end-0 ',
							classes.dropdownMenu,
						)}>
						{/* ✅ Use common function */}

						{renderSubmenu(
							'Section Cover', // main menu label
							'Cover', // submenu item label
							'cover', // upload type
							showSubmenu,
							setShowSubmenu,
							classes,
							onInputImage,
							classes.subMenuCover,
							onAddGenerative,
							!hasPermission('placement', ['create', 'edit'], true),
						)}

						{renderSubmenu(
							'Thumbnail', // main menu label
							'Thumbnail', // submenu item label
							'thumbnail', // upload type
							showSubmenu,
							setShowSubmenu,
							classes,
							onInputImage,
							classes.submenu,
							onAddGenerative,
							!hasPermission('placement', ['create', 'edit'], true),
						)}

						{/* Delete Section */}
						<Button
							className={classNames(
								'fw-medium border-0',
								{ 'cursor-default': !hasPermission('placement', 'delete') },
								classes.dropdownItemDanger,
							)}
							onClick={onDelete}
							isDisable={!hasPermission('placement', 'delete')}>
							<span className='text-danger fs-14px'>
								<Icon icon='Delete' size='2x' className='fs-23px me-2' /> Delete
								Section
							</span>
						</Button>
					</div>
				)}
			</div>
		);
	}

	// style variant stays the same
	return (
		<Button
			color='primary'
			className='w-35px h-35px p-0'
			isLight
			onClick={(e: React.MouseEvent) => e.stopPropagation()}>
			<Dropdown direction='start'>
				<DropdownToggle hasIcon={false}>
					<Button className='px-2 border-radius-12 border-0 action-button'>
						<Icon icon='MoreHoriz' className='action-button-icon fs-19px' />
					</Button>
				</DropdownToggle>
				<DropdownMenu
					className='me-3 py-2'
					style={{
						inset: '-9px 28px auto auto',
					}}>
					<DropdownItem>
						<Button
							icon='Delete'
							rounded={1}
							onClick={onDelete}
							isDisable={!hasPermission('placement', 'delete')}>
							Delete Style
						</Button>
					</DropdownItem>
				</DropdownMenu>
			</Dropdown>
		</Button>
	);
};

export default ActionButton;
