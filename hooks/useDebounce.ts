import { useCallback, useEffect, useRef } from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import debounce from 'lodash/debounce';

type DebounceCallback = (...args: any[]) => any;

function useDebounce(callback: DebounceCallback, delay: number) {
	const callbackRef = useRef<DebounceCallback>(callback);

	// Update callback reference on each render if it changes
	useEffect(() => {
		callbackRef.current = callback;
	}, [callback]);

	// eslint-disable-next-line react-hooks/exhaustive-deps
	const debouncedFn = useCallback(
		debounce((...args: any[]) => {
			callbackRef.current(...args);
		}, delay),
		[delay],
	);

	useEffect(() => {
		return () => {
			debouncedFn.cancel();
		};
	}, [debouncedFn]);

	return debouncedFn;
}

export default useDebounce;
