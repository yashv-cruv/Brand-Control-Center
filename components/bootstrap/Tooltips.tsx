import React, { cloneElement, FC, ReactNode, useState, useRef, SyntheticEvent } from 'react';
import { usePopper } from 'react-popper';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import Portal from '../../layout/Portal/Portal';

interface ITooltipsProps {
	children: ReactNode;
	title: ReactNode;
	placement?: 'auto' | 'top' | 'bottom' | 'right' | 'left';
	flip?: ('auto' | 'top' | 'bottom' | 'right' | 'left')[];
	delay?: number;
	startDelay?: number;
	isDisplayInline?: boolean;
	className?: string;
	modifiers?: object;
	isDisableElements?: boolean;
	stopPropagation?: boolean; // New prop to control event propagation
}
const Tooltips: FC<ITooltipsProps> = ({
	children,
	className,
	title,
	placement,
	flip,
	delay,
	startDelay,
	isDisplayInline,
	isDisableElements,
	modifiers,
	stopPropagation,
}) => {
	const [referenceElement, setReferenceElement] = useState(null);
	const [popperElement, setPopperElement] = useState(null);
	const [arrowElement, setArrowElement] = useState(null);
	const { styles, attributes } = usePopper(referenceElement, popperElement, {
		placement,
		modifiers: [
			{
				name: 'offset',
				options: {
					offset: [0, -3],
				},
			},
			{
				name: 'flip',
				enabled: true,
				options: {
					// @ts-ignore
					fallbackPlacements: flip,
				},
			},
			{
				name: 'arrow',
				options: {
					element: arrowElement,
				},
			},
			{ ...modifiers },
		],
	});

	const [tooltipOpen, setTooltipOpen] = useState(false);
	const startDelayTimerRef = useRef<number | null>(null);

	const ON_MOUSE_OVER = (e: SyntheticEvent) => {
		// Stop propagation if needed for nested tooltips
		if (stopPropagation) {
			e.stopPropagation();
		}

		// Clear any existing timer when mouse enters again
		if (startDelayTimerRef.current) {
			window.clearTimeout(startDelayTimerRef.current);
		}

		// Set a timer for showing the tooltip based on startDelay
		if (startDelay && startDelay > 0) {
			// @ts-ignore - setTimeout returns number in browser environment
			startDelayTimerRef.current = window.setTimeout(() => {
				setTooltipOpen(true);
				startDelayTimerRef.current = null;
			}, startDelay);
		} else {
			// If no startDelay, show tooltip immediately
			setTooltipOpen(true);
		}

		// @ts-ignore
		if (children?.props?.onMouseOver) children.props.onMouseOver(e);
	};

	const ON_MOUSE_LEAVE = (e: SyntheticEvent) => {
		// Stop propagation if needed for nested tooltips
		if (stopPropagation) {
			e.stopPropagation();
		}

		// Clear the start delay timer if mouse leaves before tooltip is shown
		if (startDelayTimerRef.current) {
			window.clearTimeout(startDelayTimerRef.current);
			startDelayTimerRef.current = null;
		}

		// Set a timer for hiding the tooltip based on delay
		if (delay && delay > 0) {
			setTimeout(() => setTooltipOpen(false), delay);
		} else {
			setTooltipOpen(false);
		}

		// @ts-ignore
		if (children?.props?.onMouseLeave) children.props.onMouseLeave(e);
	};

	const PROPS = {
		className: classNames(
			{ 'd-inline-block': isDisplayInline, 'tooltip-string': typeof children === 'string' },
			// @ts-ignore
			children?.props?.className,
		),
		onMouseOver: ON_MOUSE_OVER,
		onMouseLeave: ON_MOUSE_LEAVE,
	};

	return (
		<>
			{cloneElement(
				// @ts-ignore
				typeof children === 'string' ? (
					// @ts-ignore
					// eslint-disable-next-line react/jsx-props-no-spreading
					<span ref={setReferenceElement} {...PROPS}>
						{children}
					</span>
				) : (
					(isDisableElements && (
						// eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
						<span className='d-inline-block' tabIndex={0}>
							{children}
						</span>
					)) ||
						children
				),
				{
					ref: setReferenceElement,
					...PROPS,
				},
			)}
			{tooltipOpen && (
				<Portal>
					<div
						// @ts-ignore
						ref={setPopperElement}
						role='tooltip'
						className={classNames('tooltip bs-tooltip-auto show', className)}
						style={styles.popper}
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...attributes.popper}
						onFocus={(e) => stopPropagation && e.stopPropagation()}
						onMouseLeave={(e) => stopPropagation && e.stopPropagation()}>
						{/* @ts-ignore */}
						<div ref={setArrowElement} className='tooltip-arrow' style={styles.arrow} />
						<div className='tooltip-inner border-radius-4'>{title}</div>
					</div>
				</Portal>
			)}
		</>
	);
};

Tooltips.propTypes = {
	/**
	 * String, HTML or React Component (`<Component {...props} />`)
	 */
	children: PropTypes.node.isRequired,
	/**
	 * String, HTML or React Component
	 */
	title: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
	/**
	 * Position of tooltips
	 */
	placement: PropTypes.oneOf(['auto', 'top', 'bottom', 'right', 'left']),
	/**
	 * For situations where there is not enough space to place
	 */
	// @ts-ignore
	flip: PropTypes.arrayOf(PropTypes.oneOf(['auto', 'top', 'bottom', 'right', 'left'])),
	/**
	 * The value entered is in milliseconds
	 */
	delay: PropTypes.number,
	/**
	 * The value entered is in milliseconds, tooltip appears only if cursor stays for this duration
	 */
	startDelay: PropTypes.number,
	/**
	 * Adds style: `display: inline-block;`
	 */
	isDisplayInline: PropTypes.bool,
	className: PropTypes.string,
	/**
	 * More information, [Popper.js](https://popper.js.org/docs/v2/modifiers/)
	 */
	// eslint-disable-next-line react/forbid-prop-types
	modifiers: PropTypes.object,
	isDisableElements: PropTypes.bool,
	/**
	 * Stop event propagation to allow nested tooltips
	 */
	stopPropagation: PropTypes.bool,
};
Tooltips.defaultProps = {
	placement: 'top',
	// @ts-ignore
	flip: ['top', 'bottom'],
	delay: 0,
	startDelay: 0,
	isDisplayInline: false,
	className: undefined,
	modifiers: {
		name: 'example',
		enabled: false,
		phase: 'read',
		fn: () => {},
	},
	isDisableElements: false,
	stopPropagation: false,
};

export default Tooltips;
