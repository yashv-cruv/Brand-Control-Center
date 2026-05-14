'use client';

import React, { useCallback, useEffect, useId } from 'react';
import Spinner from './bootstrap/Spinner';

type InfiniteScrollProps = {
	children: React.ReactNode;
	hasNextPage?: boolean;
	getNextPage?: () => void;
	isLoadingNextPage?: boolean;

	/**
	 * In case you want to use a custom loader, pass it here.
	 */
	loader?: React.ReactNode;
};

/**
 * Infinite scroll component that triggers a callback when the last element is in view.
 * @param param - Props for the component.
 * @returns JSX.Element
 */
export const InfiniteScroll = ({
	children,
	getNextPage,
	isLoadingNextPage,
	hasNextPage,
	loader,
}: InfiniteScrollProps) => {
	const lastElementId = useId();

	const elementLoader = loader ?? (
		<div className='w-100 h-30px d-flex align-items-center justify-content-center'>
			<Spinner color='primary' isSmall />
		</div>
	);

	const callNextPage = useCallback(() => {
		if (hasNextPage && !isLoadingNextPage) {
			getNextPage?.();
		}
	}, [getNextPage, hasNextPage, isLoadingNextPage]);

	useEffect(() => {
		const lastElement = document.getElementById(lastElementId);
		if (!lastElement) return;
		const observer = new IntersectionObserver(
			(entries) => {
				const lastEntry = entries[0];
				if (lastEntry && lastEntry.isIntersecting && lastEntry.intersectionRatio >= 0.95) {
					callNextPage();
				}
			},
			{ threshold: 0.95 },
		);

		observer.observe(lastElement);

		// eslint-disable-next-line consistent-return
		return () => {
			observer.unobserve(lastElement);
		};
	}, [callNextPage, lastElementId]);

	return (
		<>
			{children}
			<div id={lastElementId} className='h-8px' />
			{hasNextPage && elementLoader}
		</>
	);
};
