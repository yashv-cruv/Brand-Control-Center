import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import CustomModal, {
	CustomModalBody,
	CustomModalFooter,
	CustomModalHeader,
	CustomModalTitle,
} from '@components/bootstrap/CustomModal';
import Button from '@components/bootstrap/Button';
import { Frame } from '../../_utils';

// CustomModal differs from Modal in two ways:
//   1. `sizeBox` — set exact pixel width/height on the dialog
//   2. `controller` — renders extra content outside the modal-content box (e.g. a step indicator)
// All other variants (Centered, Sizes, StaticBackdrop) are already covered in Modal.stories.tsx.

const meta: Meta<typeof CustomModal> = {
	title: 'UI/Bootstrap/CustomModal',
	component: CustomModal,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof CustomModal>;

export const Default: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Frame>
				<Button color='primary' onClick={() => setIsOpen(true)}>
					Open CustomModal
				</Button>
				<CustomModal isOpen={isOpen} setIsOpen={setIsOpen} controller={null}>
					<CustomModalHeader setIsOpen={setIsOpen}>
						<CustomModalTitle id='cm-default'>Custom Modal</CustomModalTitle>
					</CustomModalHeader>
					<CustomModalBody>
						Children are wrapped in <code>overflow: clip; border-radius: 16px</code> —
						unique to CustomModal.
					</CustomModalBody>
					<CustomModalFooter>
						<Button color='secondary' onClick={() => setIsOpen(false)}>
							Close
						</Button>
					</CustomModalFooter>
				</CustomModal>
			</Frame>
		);
	},
};

export const WithSizeBox: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Frame>
				<Button color='primary' onClick={() => setIsOpen(true)}>
					Fixed 480×320 Modal
				</Button>
				<CustomModal
					isOpen={isOpen}
					setIsOpen={setIsOpen}
					sizeBox={{ width: 480, height: 320 }}
					controller={null}>
					<CustomModalHeader setIsOpen={setIsOpen}>
						<CustomModalTitle id='cm-sizebox'>Fixed Size Modal</CustomModalTitle>
					</CustomModalHeader>
					<CustomModalBody>
						This dialog is pinned to exactly <strong>480×320 px</strong> via{' '}
						<code>sizeBox</code>.
					</CustomModalBody>
					<CustomModalFooter>
						<Button color='primary' onClick={() => setIsOpen(false)}>
							OK
						</Button>
					</CustomModalFooter>
				</CustomModal>
			</Frame>
		);
	},
};

export const WithController: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		const [step, setStep] = useState(1);

		const StepIndicator = (
			<div
				style={{
					display: 'flex',
					justifyContent: 'center',
					gap: '0.5rem',
					padding: '0.75rem',
					background: 'var(--bs-light)',
					borderTop: '1px solid var(--bs-border-color)',
				}}>
				{[1, 2, 3].map((s) => (
					<div
						key={s}
						style={{
							width: 10,
							height: 10,
							borderRadius: '50%',
							background: s === step ? 'var(--bs-primary)' : 'var(--bs-gray-400)',
						}}
					/>
				))}
			</div>
		);

		return (
			<Frame>
				<Button
					color='primary'
					onClick={() => {
						setIsOpen(true);
						setStep(1);
					}}>
					Open with Controller
				</Button>
				<CustomModal isOpen={isOpen} setIsOpen={setIsOpen} controller={StepIndicator}>
					<CustomModalHeader setIsOpen={setIsOpen}>
						<CustomModalTitle id='cm-controller'>Step {step} of 3</CustomModalTitle>
					</CustomModalHeader>
					<CustomModalBody>
						The <code>controller</code> prop renders content below the modal-content
						box. Here it shows a step indicator.
					</CustomModalBody>
					<CustomModalFooter>
						{step > 1 && (
							<Button color='secondary' isLight onClick={() => setStep((s) => s - 1)}>
								Back
							</Button>
						)}
						{step < 3 ? (
							<Button color='primary' onClick={() => setStep((s) => s + 1)}>
								Next
							</Button>
						) : (
							<Button color='success' onClick={() => setIsOpen(false)}>
								Finish
							</Button>
						)}
					</CustomModalFooter>
				</CustomModal>
			</Frame>
		);
	},
};
