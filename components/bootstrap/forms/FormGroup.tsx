import React, { cloneElement, FC, HTMLAttributes, ReactElement, ReactNode } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import TagWrapper from '../../TagWrapper';
import Label from './Label';
import FormText from './FormText';
import Tooltips from '../Tooltips';

interface IFormGroupProps extends HTMLAttributes<HTMLElement> {
	children: ReactElement | ReactElement[];
	className?: string;
	labelClassName?: string;
	childWrapperClassName?: string;
	tag?: 'div' | 'section';
	isFloating?: boolean;
	id?: string;
	label?: string;
	size?: 'lg' | 'sm' | null;
	isHiddenLabel?: boolean;
	isColForLabel?: boolean;
	formText?: ReactNode;
	name?: string;
	currentCharLength?: number;
	charLength?: number;
	isRequired?: boolean;
	tooltipText?: string | null;
}
const FormGroup: FC<IFormGroupProps> = ({
	children,
	tag,
	className,
	labelClassName,
	childWrapperClassName,
	label,
	id,
	isFloating,
	size,
	isColForLabel,
	isHiddenLabel,
	formText,
	currentCharLength,
	charLength,
	isRequired,
	tooltipText,
	...props
}) => {
	const LABEL = (
		<div className='d-flex justify-content-between'>
			<span>
				<Label
					className={labelClassName}
					htmlFor={id}
					isHidden={isHiddenLabel}
					isColForLabel={isColForLabel}
					size={size}>
					{label}
					{isRequired && <span className='text-danger'> *</span>}
				</Label>
				{tooltipText && (
					<Tooltips title={tooltipText ?? ''} className='my-2'>
						<Icon icon='InfoOutline' className='mb-1 ms-1 text-gray-600' size='lg' />
					</Tooltips>
				)}
			</span>

			{charLength && (
				<Label
					// className={labelClassName}
					htmlFor={id}
					isHidden={isHiddenLabel}
					isColForLabel={isColForLabel}
					size={size}
					style={{
						color: '#999999',
						fontWeight: '400',
					}}>
					{`${currentCharLength}/${charLength ?? 0}`}
				</Label>
			)}
		</div>
	);

	const CHILDREN =
		id && !Array.isArray(children)
			? cloneElement(children, {
					id,
					size: size || children?.props.size,
					placeholder: isFloating ? label : children.props.placeholder,
					'aria-describedby': formText ? `${id}-text` : null,
			  })
			: children;

	const FORM_TEXT = formText && <FormText id={`${id}-text`}>{formText}</FormText>;
	return (
		<TagWrapper
			tag={tag}
			className={classNames({ 'form-floating': isFloating, row: isColForLabel }, className)}
			// eslint-disable-next-line react/jsx-props-no-spreading
			{...props}>
			{label && !isFloating && LABEL}

			{childWrapperClassName ? (
				<div className={childWrapperClassName}>
					{CHILDREN}
					{FORM_TEXT}
				</div>
			) : (
				CHILDREN
			)}

			{label && isFloating && LABEL}

			{!childWrapperClassName && FORM_TEXT}
		</TagWrapper>
	);
};
FormGroup.propTypes = {
	// @ts-ignore
	children: PropTypes.node.isRequired,
	className: PropTypes.string,
	labelClassName: PropTypes.string,
	childWrapperClassName: PropTypes.string,
	tag: PropTypes.oneOf(['div', 'section']),
	isFloating: PropTypes.bool,
	id: PropTypes.string,
	label: PropTypes.string,
	size: PropTypes.oneOf([null, 'lg', 'sm']),
	isHiddenLabel: PropTypes.bool,
	isColForLabel: PropTypes.bool,
	isRequired: PropTypes.bool,
	// @ts-ignore
	// eslint-disable-next-line react/require-default-props
	formText: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
	tooltipText: PropTypes.string,
};
FormGroup.defaultProps = {
	className: undefined,
	labelClassName: undefined,
	childWrapperClassName: undefined,
	tag: 'div',
	isFloating: false,
	id: undefined,
	label: undefined,
	size: null,
	isHiddenLabel: false,
	isColForLabel: false,
	formText: undefined,
	isRequired: false,
	tooltipText: null,
};

export default FormGroup;
