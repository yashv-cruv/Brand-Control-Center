import React, { ReactNode } from 'react';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import { TModalSize } from '@type/modal-type';
import Button, { IButtonProps } from '@components/bootstrap/Button';
import Spinner from './bootstrap/Spinner';

interface ModalButton {
	name: string;
	action: 'close' | 'proceed' | string;
	color?: string;
	isLink?: boolean;
	isLight?: boolean;
	icon?: string;
}

interface GenericModalProps {
	isOpen: boolean;
	size?: TModalSize;
	config: {
		id: any;
		title: string;
		message: string | ReactNode;
		buttons: ModalButton[];
	};
	items?: { name?: string; id?: string };
	isLoading?: boolean;
	isStaticBackdrop?: boolean;
	onClose: () => void;
	onProceed?: (id?: string) => void;
	onApiCall?: (id?: string) => void;
}

const GenericModal: React.FC<GenericModalProps> = ({
	isOpen,
	size = null,
	config,
	items,
	isLoading,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	isStaticBackdrop,
	onClose,
	onProceed,
	onApiCall,
}) => {
	const handleAction = (action: string): void => {
		if (action === 'close') {
			onClose();
		} else if (action === 'apiCall') {
			if (items?.id) {
				onApiCall?.(items.id);
			} else {
				onApiCall?.();
				console.log('No ID passed to proceed action');
			}
		} else if (action === 'proceed') {
			if (items?.id) {
				onProceed?.(items.id);
			} else {
				onProceed?.();
				console.log('No ID passed to proceed action');
			}
		}
	};

	return (
		<Modal
			isOpen={isOpen}
			setIsOpen={onClose}
			isCentered
			titleId={config.id}
			isAnimation={false}
			size={size}>
			<ModalHeader setIsOpen={onClose} className='align-items-start px-4 pt-4'>
				<ModalTitle tag='h4' className='fw-semibold mt-2 text-black fs-18px' id={config.id}>
					{config.title} {items?.name && `${items?.name}?`}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>{config.message}</ModalBody>
			<ModalFooter>
				{config.buttons.map((btn, idx) => (
					<Button
						key={idx?.toString()}
						color={(btn.color as IButtonProps['color']) || 'primary'}
						onClick={() => handleAction(btn.action)}
						isLink={btn.isLink}
						isLight={btn.isLight}
						isDisable={isLoading}
						icon={btn.icon}>
						{isLoading && btn.action === 'proceed' && <Spinner inButton isSmall />}
						{btn.name}
					</Button>
				))}
			</ModalFooter>
		</Modal>
	);
};

export default GenericModal;
