import { memo, useState } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';
import DynamicLabel from './DynamicLabel';
import { ENVIRONMENT_OPTIONS, ENVIRONMENT_SELECT_ALL, TEnvironmentOption } from '../constants';

interface IEnvironmetnDropdownProps {
	selectedEnvironments: string[];
	setSelectedEnvironments: (environments: string[]) => void;
	invalidFeedback?: any;
	disabled?: boolean;
}

type DropdownListItemProps = {
	item: TEnvironmentOption;
	checked: boolean;
	onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

const useStyles = createUseStyles({
	dropdownBtn: {
		'&:first-child:active, &.btn.show': {
			borderColor: 'transparent !important',
		},
	},
	dropdownIcon: {
		width: 20,
		height: 20,
	},
	dropdownItem: {
		'&:hover': {
			color: COLORS.gray800,
		},
		color: COLORS.gray800,
	},
});

const DropdownListItem = memo(({ item, checked, onChange }: DropdownListItemProps) => {
	const classes = useStyles();

	return (
		<DropdownItem key={item.value}>
			<div
				className={`d-flex align-items-center gap-1 fw-medium border-radius-8 ${classes.dropdownItem}`}>
				<Checks
					id={item.value}
					name={item.value}
					type='checkbox'
					onChange={onChange}
					checked={checked}
					className='fw-medium text-gray-800 w-16px h-16px'
				/>
				<label htmlFor={item.value} className='m-0 p-0'>
					{item.label}
				</label>
			</div>
		</DropdownItem>
	);
});

const EnvironmentDropdown = ({
	selectedEnvironments,
	setSelectedEnvironments,
	invalidFeedback,
	disabled,
}: IEnvironmetnDropdownProps) => {
	const classes = useStyles();

	const [isOpen, setIsOpen] = useState(false);

	const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, checked } = e.target;

		if (name === ENVIRONMENT_SELECT_ALL.value) {
			setSelectedEnvironments(checked ? ENVIRONMENT_OPTIONS.map((o) => o.value) : []);
		} else {
			setSelectedEnvironments(
				checked
					? [...selectedEnvironments, name]
					: selectedEnvironments.filter((v) => v !== name),
			);
		}
	};

	const isAllSelected = () => selectedEnvironments.length === ENVIRONMENT_OPTIONS.length;

	const getSelectedRoles = () => {
		if (selectedEnvironments.length === 0) return 'Select Environment';
		if (selectedEnvironments.length === ENVIRONMENT_OPTIONS.length) return 'All Environments';
		return `${selectedEnvironments.length} Selected`;
	};

	const getInputLabel = () => {
		if (selectedEnvironments.length === ENVIRONMENT_OPTIONS.length) return ['All Environments'];
		return ENVIRONMENT_OPTIONS.filter((o) => selectedEnvironments.includes(o.value)).map(
			(o) => o.label,
		);
	};

	const getSelectedLabels = () => {
		const selectedLabels = ENVIRONMENT_OPTIONS.filter((option) =>
			selectedEnvironments.includes(option.value),
		).map((option) => option.label);

		if (selectedLabels.length === 0) return '';

		const maxDisplay = 2;
		if (selectedLabels.length <= maxDisplay) return selectedLabels.join(', ');

		const remaining = selectedLabels.length - maxDisplay;
		return `${selectedLabels.slice(0, maxDisplay).join(', ')}, +${remaining} more`;
	};

	return (
		<div className='w-100 d-flex flex-column gap-1'>
			<Dropdown
				isOpen={isOpen}
				setIsOpen={(open) => {
					if (disabled) return;
					setIsOpen(open as boolean);
				}}>
				<DropdownToggle hasIcon={false}>
					<Button className={`input-group p-0 ${classes.dropdownBtn}`}>
						<div
							className={classNames('w-100 form-control text-start fw-medium', {
								'is-invalid pe-3': invalidFeedback,
								'bg-gray-200 cursor-default': disabled,
							})}
							title={getSelectedLabels()}>
							<span className='d-flex align-items-center justify-content-between'>
								<span
									className={classNames('w-100 text-gray-800', {
										'text-gray-500':
											getSelectedRoles() === 'Select Environment',
									})}>
									{getSelectedRoles() === 'Select Environment' ? (
										getSelectedRoles()
									) : (
										<DynamicLabel items={getInputLabel()} />
									)}
								</span>
								<Icon
									icon='KeyboardArrowDown'
									className={`text-gray-600 flex-shrink-1 ${classes.dropdownIcon}`}
									size='lg'
								/>
							</span>
						</div>
					</Button>
				</DropdownToggle>
				{invalidFeedback ? (
					<span className='text-danger fs-12px'>{invalidFeedback}</span>
				) : (
					// eslint-disable-next-line react/jsx-no-useless-fragment
					<></>
				)}

				<DropdownMenu isAlignmentEnd className='w-100'>
					<DropdownListItem
						onChange={handleToggle}
						checked={isAllSelected()}
						item={ENVIRONMENT_SELECT_ALL}
					/>

					{ENVIRONMENT_OPTIONS.map((item) => (
						<DropdownListItem
							key={item.value}
							onChange={handleToggle}
							checked={selectedEnvironments.includes(item.value)}
							item={item}
						/>
					))}
				</DropdownMenu>
			</Dropdown>
		</div>
	);
};

export { EnvironmentDropdown };
