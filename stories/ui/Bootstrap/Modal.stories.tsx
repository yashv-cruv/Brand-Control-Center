import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Modal, {
	ModalHeader,
	ModalTitle,
	ModalBody,
	ModalFooter,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Modal> = {
	title: 'UI/Bootstrap/Modal',
	component: Modal,
	parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof Modal>;

type ModalProps = React.ComponentProps<typeof Modal>;

interface DemoProps {
	buttonLabel: string;
	buttonColor?: React.ComponentProps<typeof Button>['color'];
	title: string;
	body: ReactNode;
	footer?: (close: () => void) => ReactNode;
	modalProps?: Partial<Omit<ModalProps, 'isOpen' | 'setIsOpen' | 'titleId' | 'children'>>;
	titleId: string;
}

const ModalDemo = ({
	buttonLabel,
	buttonColor = 'primary',
	title,
	body,
	footer,
	modalProps,
	titleId,
}: DemoProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const close = () => setIsOpen(false);
	return (
		<div style={{ padding: '2rem' }}>
			<Button color={buttonColor} onClick={() => setIsOpen(true)}>
				{buttonLabel}
			</Button>
			<Modal isOpen={isOpen} setIsOpen={setIsOpen} titleId={titleId} {...modalProps}>
				<ModalHeader setIsOpen={setIsOpen}>
					<ModalTitle id={titleId}>{title}</ModalTitle>
				</ModalHeader>
				<ModalBody>{body}</ModalBody>
				<ModalFooter>
					{footer ? (
						footer(close)
					) : (
						<Button color='primary' onClick={close}>
							Close
						</Button>
					)}
				</ModalFooter>
			</Modal>
		</div>
	);
};

export const Default: Story = {
	render: () => (
		<ModalDemo
			titleId='modal-default'
			buttonLabel='Open Modal'
			title='Modal Title'
			body='This is the modal body. You can put any content here.'
			footer={(close) => (
				<>
					<Button color='secondary' isOutline onClick={close}>
						Cancel
					</Button>
					<Button color='primary' onClick={close}>
						Confirm
					</Button>
				</>
			)}
		/>
	),
};

export const Centered: Story = {
	render: () => (
		<ModalDemo
			titleId='modal-centered'
			buttonLabel='Open Centered Modal'
			buttonColor='success'
			title='Centered Modal'
			body='Vertically centered in the viewport.'
			modalProps={{ isCentered: true }}
		/>
	),
};

const SizesDemo = () => {
	const [openSize, setOpenSize] = useState<'sm' | 'lg' | 'xl' | null>(null);
	return (
		<div style={{ display: 'flex', gap: '0.5rem', padding: '2rem' }}>
			{(['sm', 'lg', 'xl'] as const).map((size) => (
				<Button key={size} color='primary' isOutline onClick={() => setOpenSize(size)}>
					{size.toUpperCase()} Modal
				</Button>
			))}
			<Modal
				isOpen={!!openSize}
				setIsOpen={() => setOpenSize(null)}
				size={openSize ?? undefined}
				titleId='modal-size'>
				<ModalHeader setIsOpen={() => setOpenSize(null)}>
					<ModalTitle id='modal-size'>{openSize?.toUpperCase()} Modal</ModalTitle>
				</ModalHeader>
				<ModalBody>
					This modal uses size: <strong>{openSize}</strong>
				</ModalBody>
				<ModalFooter>
					<Button color='primary' onClick={() => setOpenSize(null)}>
						Close
					</Button>
				</ModalFooter>
			</Modal>
		</div>
	);
};

export const Sizes: Story = {
	render: () => <SizesDemo />,
};

export const StaticBackdrop: Story = {
	render: () => (
		<ModalDemo
			titleId='modal-static'
			buttonLabel='Static Backdrop Modal'
			buttonColor='warning'
			title='Static Backdrop'
			body="Clicking outside this modal won't close it."
			modalProps={{ isStaticBackdrop: true }}
		/>
	),
};
