'use client';

import { useCallback, useMemo } from 'react';
import { DropdownTrigger } from '@common/partial/Embed/DropdownTrigger';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { getValidKeys, processSection } from './utils';
import { DynamicRadioFields } from './DynamicRadioFields';

type OverlayDropdownProps = {
	currentKey: string;
	label: string;
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	value: Record<string, any>;
	onChange: (value: Record<string, any>) => void;
	getDisabledSections: (currentKey: string) => string[];
	disabled?: boolean;
	config: Record<string, any>[];
};

export const OverlayDropdown = ({
	currentKey,
	label,
	open,
	setOpen,
	value,
	onChange,
	getDisabledSections,
	disabled = false,
	config,
}: OverlayDropdownProps) => {
	const getSectionLabel = useCallback(
		(data: Record<string, any>) => {
			if (!data || Object.keys(data).length === 0) return [{ label: 'None' }];
			const findValidKeys = getValidKeys(data);
			const findFields = config.filter((item) => findValidKeys.includes(item.key));
			return findFields.map((el) => ({ label: el.section }));
		},
		[config],
	);

	const handleChange = (updated: Record<string, any>) => {
		onChange(processSection(updated));
	};

	const placeholder = useMemo(() => getSectionLabel(value), [value, getSectionLabel]);

	return (
		<div className='d-flex flex-column'>
			<span className='fw-medium text-gray-900 mb-1'>{label}</span>
			<Dropdown isOpen={open} setIsOpen={setOpen}>
				<DropdownToggle hasIcon={false}>
					<DropdownTrigger
						open={open}
						setOpen={setOpen}
						placeholder='Select options to add'
						variant='Text'
						isValid
						items={placeholder}
						disabled={disabled}
						className='position-relative'
						hiddenCountSuffix=''
					/>
				</DropdownToggle>

				<DropdownMenu className='top-100 mt-1 w-100 border'>
					<DropdownItem>
						<DynamicRadioFields
							config={config as any}
							values={value}
							onChange={handleChange}
							disabledSections={getDisabledSections(currentKey)}
						/>
					</DropdownItem>
				</DropdownMenu>
			</Dropdown>
		</div>
	);
};
