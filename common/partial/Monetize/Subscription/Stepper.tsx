import React from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
// If you use FontAwesome, Lucide, or any icon library, import here.
// Example with Lucide:

type Step = { id: number; completed: boolean; label: string };

interface StepProps {
	steps: Step[];
	currentStep: number;
	setCurrentStep: (currentStep: number) => void;
}

const Stepper: React.FC<StepProps> = ({ steps, currentStep = 2, setCurrentStep }) => {
	const handleStepClick = (step: Step) => {
		if (step.id < currentStep || step.completed) {
			setCurrentStep(step.id);
		}
	};

	return (
		<div className='d-flex align-items-center gap-3'>
			{steps.map((step, index: number) => {
				const isActive = step.id === currentStep;
				const isCompleted = step.completed || step.id < currentStep;

				return (
					<React.Fragment key={step.id}>
						{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus */}
						<span
							className={classNames(
								'fw-semibold text-nowrap user-select-none d-flex gap-2 align-items-center',
								{
									'text-primary': isActive || isCompleted, // ✅ primary label color
									'text-gray-500': !isActive && !isCompleted,
									'cursor-pointer': isCompleted,
									'cursor-not-allowed': step.id > currentStep && !step.completed,
								},
							)}
							role='button'
							onClick={() => handleStepClick(step)}>
							{/* ✅ Show Check icon for completed steps */}
							{isCompleted && !isActive ? (
								<Icon icon='CheckCircle' color='primary' className='fs-15px' />
							) : (
								<span
									className={classNames('rounded-circle border w-12px h-12px', {
										'border-primary border-2': isActive,
										'border-gray-400': !isActive,
									})}
								/>
							)}
							{step.label}
						</span>

						{index < steps.length - 1 && (
							<span
								className={classNames('border-top w-50px h-1px', {
									// 'border-primary': isCompleted,
									'border-gray-400': !isCompleted,
								})}
							/>
						)}
					</React.Fragment>
				);
			})}
		</div>
	);
};

export function completeStep(currentStep: number, steps: Step[]) {
	const updatedSteps = steps.map((step) =>
		step.id === currentStep ? { ...step, completed: true } : step,
	);

	const isLastStep = currentStep >= steps.length;

	return {
		updatedSteps,
		currentStep: isLastStep ? currentStep : currentStep + 1,
	};
}

export default Stepper;
