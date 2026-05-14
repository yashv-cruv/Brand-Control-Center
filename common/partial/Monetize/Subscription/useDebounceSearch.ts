import { useState, useEffect, useRef } from 'react';

interface UseDebouncedSearch {
	query: string | null;
	apiFunc: (query: string, signal: AbortSignal) => void;
	delay?: number;
	callbackFunc?: (isValid: boolean) => void;
	resCallbackFunc?: (res: any) => void;
}

const useDebouncedSearch = (props: UseDebouncedSearch) => {
	const { query, delay = 400, apiFunc, callbackFunc, resCallbackFunc } = props;

	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [debouncedQuery, setDebouncedQuery] = useState(query);

	// Ref to store the current query without triggering re-renders
	const queryRef = useRef(query);
	const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const abortControllerRef = useRef<AbortController | null>(null);

	// Keep track of the query value
	useEffect(() => {
		queryRef.current = query;
	}, [query]);

	// Debounce the search query change
	useEffect(() => {
		// Clear previous timeout
		if (debounceTimeoutRef.current) {
			clearTimeout(debounceTimeoutRef.current);
		}

		// Set the timeout to update the debounced query after delay
		debounceTimeoutRef.current = setTimeout(() => {
			setDebouncedQuery(queryRef.current); // Set the debounced query after delay
		}, delay);

		// Cleanup the timeout on component unmount or when query changes
		return () => {
			if (debounceTimeoutRef.current) {
				clearTimeout(debounceTimeoutRef.current);
			}
		};
	}, [query, delay]);

	const fetchData = async () => {
		// ! Removed for trigger api when clear query
		// if (!debouncedQuery) return;
		if (typeof debouncedQuery === 'object') return;

		// Abort the previous request if it exists
		if (abortControllerRef?.current) {
			abortControllerRef?.current?.abort();
		}

		// Create a new AbortController for the current request
		abortControllerRef.current = new AbortController();
		const { signal } = abortControllerRef.current;

		setLoading(true);
		setError(null);

		try {
			const response: any = await apiFunc(debouncedQuery, signal);
			if (response) {
				setData(response);
				callbackFunc?.(true);
				resCallbackFunc?.(response);
			}
		} catch (err: any) {
			if (err.name !== 'AbortError') {
				setError('Something went wrong!');
				callbackFunc?.(false);
				resCallbackFunc?.(null);
			}
		} finally {
			setLoading(false);
		}
	};

	// Trigger the fetch when the debounced query changes
	useEffect(() => {
		// Trigger the fetch when the query is even empty string
		if (debouncedQuery !== null && debouncedQuery !== undefined) {
			fetchData();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [debouncedQuery]);

	return { data, loading, error };
};

export default useDebouncedSearch;
