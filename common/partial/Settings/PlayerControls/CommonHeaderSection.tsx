import { CardHeader } from '@components/bootstrap/Card';
import React, { useState } from 'react';
import CustomSelect from '@components/CustomSelect';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { TDeviceType } from '../GuidedOnboardingControls/types';
// import DeviceTypeSwitchModal from './DeviceTypeSwitchModal';

interface ICommonHeaderSection {
	title: string;
	type: TDeviceType;
	isChangesInForm: boolean;
	onTypeSwitch: (type: TDeviceType) => void;
	onResetForm?: () => void;
}

const CommonHeaderSection = ({
	title,
	isChangesInForm,
	type,
	onTypeSwitch,
	onResetForm,
}: ICommonHeaderSection) => {
	const [isDeviceTypeSwitchOpen, setIsDeviceTypeSwitchOpen] = useState<{
		isOpen: boolean;
		to?: TDeviceType;
	}>({ isOpen: false });

	return (
		<CardHeader className='flex-column align-items-start gap-2'>
			{/* Section Title */}
			<h5 className='fw-semibold'>{title}</h5>

			{/* Device Type Dropdown */}
			<CustomSelect
				className='w-100'
				options={[
					{ value: 'mobile', label: 'Mobile App', icon: 'CustomSdk' },
					{ value: 'web', label: 'Web', icon: 'Monitor' },
				]}
				placeholder=''
				value={type}
				showSelected
				onChange={(value) => {
					const deviceType = value as TDeviceType;
					if (isChangesInForm) {
						setIsDeviceTypeSwitchOpen({
							isOpen: true,
							to: deviceType,
						});
					} else {
						onTypeSwitch(deviceType);
					}
				}}
			/>

			{/* <DeviceTypeSwitchModal
				isOpen={isDeviceTypeSwitchOpen.isOpen}
				setIsOpen={(arg) => setIsDeviceTypeSwitchOpen({ isOpen: arg })}
				onContinue={() => {
					onTypeSwitch(isDeviceTypeSwitchOpen.to as TDeviceType);
					setIsDeviceTypeSwitchOpen({ isOpen: false });
				}}
			/> */}
			<GenericModal
				isOpen={isDeviceTypeSwitchOpen.isOpen}
				config={modalConfigs.switchDeviceTypePlayerControl}
				onClose={() => setIsDeviceTypeSwitchOpen({ isOpen: false })}
				onProceed={() => {
					onResetForm?.();
					onTypeSwitch(isDeviceTypeSwitchOpen.to as TDeviceType);
					setIsDeviceTypeSwitchOpen({ isOpen: false });
				}}
			/>
		</CardHeader>
	);
};

export default CommonHeaderSection;
