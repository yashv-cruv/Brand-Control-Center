import { useState, type ChangeEvent, type ReactNode } from 'react';

export const onValue =
	(set: (v: string) => void) =>
	(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
		set(e.target.value);

export const useTouchedField = (initial = '') => {
	const [value, setValue] = useState(initial);
	const [isTouched, setTouched] = useState(false);
	const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		setValue(e.target.value);
		setTouched(true);
	};
	return { value, setValue, isTouched, setTouched, onChange };
};

export const Frame = ({ width = 400, children }: { width?: number; children: ReactNode }) => (
	<div style={{ maxWidth: width }}>{children}</div>
);

export const Stack = ({
	gap = '1rem',
	width = 400,
	children,
}: {
	gap?: string;
	width?: number;
	children: ReactNode;
}) => (
	<div style={{ display: 'flex', flexDirection: 'column', gap, maxWidth: width }}>{children}</div>
);
