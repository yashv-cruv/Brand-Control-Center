'use client';

import { useCallback, useRef, useEffect } from 'react';
import { DragUpdate } from '@hello-pangea/dnd';
import { SCROLL_SPEED, SCROLL_INTERVAL } from '../constants';

interface UseDragAutoScrollProps {
	containerRef: React.RefObject<HTMLDivElement>;
}

/**
 * Custom hook for handling auto-scroll during drag operations
 * Scrolls the container when dragging near the edges
 */
export const useDragAutoScroll = ({ containerRef }: UseDragAutoScrollProps) => {
	const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null);

	// Clean up scroll interval on unmount
	useEffect(() => {
		return () => {
			if (scrollIntervalRef.current) {
				clearInterval(scrollIntervalRef.current);
			}
		};
	}, []);

	const autoScroll = useCallback((direction: 'up' | 'down') => {
		if (!containerRef.current) return;
		const currentScroll = containerRef.current.scrollTop;
		const maxScroll = containerRef.current.scrollHeight - containerRef.current.clientHeight;

		if (direction === 'down' && currentScroll < maxScroll) {
			containerRef.current.scrollTop = currentScroll + SCROLL_SPEED;
		} else if (direction === 'up' && currentScroll > 0) {
			containerRef.current.scrollTop = currentScroll - SCROLL_SPEED;
		}
	}, []);

	const handleDragUpdate = useCallback(
		(update: DragUpdate) => {
			if (!containerRef.current) return;

			const scrollContainer = containerRef.current;
			const { clientHeight, scrollTop, scrollHeight } = scrollContainer;

			// Simple auto-scroll based on destination index
			// When dragging towards the end of list, scroll down; towards beginning, scroll up
			if (update.destination) {
				const totalHeight = scrollHeight - clientHeight;
				const itemHeight = totalHeight > 0 ? clientHeight / 5 : 50; // estimate item height
				const triggerZone = itemHeight * 2;

				// Get the scroll position relative to where item is being dragged
				const itemScrollPos = update.destination.index * itemHeight;
				const bottomTrigger = scrollTop + clientHeight - triggerZone;
				const topTrigger = scrollTop + triggerZone;

				if (itemScrollPos > bottomTrigger && scrollTop < totalHeight) {
					if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
					scrollIntervalRef.current = setInterval(
						() => autoScroll('down'),
						SCROLL_INTERVAL,
					);
				} else if (itemScrollPos < topTrigger && scrollTop > 0) {
					if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
					scrollIntervalRef.current = setInterval(
						() => autoScroll('up'),
						SCROLL_INTERVAL,
					);
				} else {
					if (scrollIntervalRef.current) {
						clearInterval(scrollIntervalRef.current);
						scrollIntervalRef.current = null;
					}
				}
			}
		},
		[autoScroll],
	);

	const handleDragEnd = useCallback(() => {
		// Clear any ongoing scroll
		if (scrollIntervalRef.current) {
			clearInterval(scrollIntervalRef.current);
			scrollIntervalRef.current = null;
		}
	}, []);

	return {
		handleDragUpdate,
		handleDragEnd,
	};
};
