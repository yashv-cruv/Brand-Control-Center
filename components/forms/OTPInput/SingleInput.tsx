import React, { memo, useRef, useLayoutEffect } from 'react';
import { sanitizeInput } from '@components/bootstrap/utils';
import usePrevious from '@hooks/usePrevious';

export interface SingleOTPInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	focus?: boolean;
}

export const SingleOTPInputComponent = (props: SingleOTPInputProps) => {
	const { focus, autoFocus, onChange, value, ...rest } = props;
	const inputRef = useRef<HTMLInputElement>(null);
	const prevFocus = usePrevious(!!focus);

	useLayoutEffect(() => {
		if (inputRef.current) {
			if (focus && autoFocus) {
				inputRef.current.focus();
			}
			if (focus && autoFocus && focus !== prevFocus) {
				inputRef.current.focus();
				inputRef.current.select();
			}
		}
	}, [autoFocus, focus, prevFocus]);

	const handleChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
		const sanitizedValue = sanitizeInput(event.target.value);
		const newEvent = {
			...event,
			target: {
				...event.target,
				value: sanitizedValue,
			},
		};
		onChange?.(newEvent);
	};

	return <input ref={inputRef} onChange={handleChange} value={sanitizeInput(value)} {...rest} />;
};

const SingleOTPInput = memo(SingleOTPInputComponent);
export default SingleOTPInput;
