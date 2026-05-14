import classNames from 'classnames';
import { HTMLAttributes, ReactNode } from 'react';

type TitleWithDescriptionProps = {
	title: string;
	description?: string;
	disabled?: boolean;
	children?: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export const SectionTitle = ({
	children,
	description,
}: {
	children: ReactNode;
	description?: string;
}) => {
	return (
		<div className='col-12'>
			<h5 className='fw-semibold text-gray-800 m-0 fs-16px'>{children}</h5>
			{description && <p className='m-0 fs-12px fw-medium text-gray-600'>{description}</p>}
		</div>
	);
};

export const FieldWrapper = ({
	title,
	description,
	children,
	className,
	disabled,
	...restDivProps
}: TitleWithDescriptionProps) => {
	return (
		<div
			className={classNames(
				'd-flex align-items-center justify-content-between gap-3',
				className,
			)}
			{...restDivProps}>
			<div
				className={`d-flex flex-column gap-1 ${
					disabled ? 'opacity-25 cursor-default' : ''
				}`}>
				<span className='fw-medium text-gray-900 fs-14px'>{title}</span>
				{description && <span className='text-gray-600 fs-12px'>{description}</span>}
			</div>
			{children}
		</div>
	);
};

export const Divider = () => {
	return (
		<div className='col-12'>
			<div className='w-100 border-top' />
		</div>
	);
};
