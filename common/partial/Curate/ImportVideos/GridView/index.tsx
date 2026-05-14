import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import classNames from 'classnames';
import { type TClipItVideo } from '@type/common/generated-videos-type';
import NoResultsState from '@common/partial/CommonNoResult';
import { getVideoDetailsAPI, getGeneratedVideoListAPI, updateClipitAPI } from '@lib/api/clipit';
import Personalization from '@assets/img/personalization.png';
import { patchCurateRetryTaskAPI } from '@lib/api/curate-post';
import { ClipItHeader, SocialImportHeader, UploadHeader } from './AccordionLeftHeader';
import { ClipItComponent, SocialImportComponent, UploadComponent } from './CurateTypes';
import { useCurateActivityTimeline } from '../../Context';
import { useCurateActivity } from '../../Context/Activity';
import { isFilterApplied } from '../helpers';

type SourceBrand = {
	brand_id: number;
	name: string;
	logo: string;
	subdomain: string;
	nickname?: string;
};

export type TaskLog = {
	task_id: string;
	name: string;
	url: string | null;
	task_name: string;
	source: 'local' | 'url' | 'rss';
	status: 'failed' | 'completed' | 'processing';
	created_at: string;
	total_count: number;
	approved_count: number;
	note: string | null;
	is_viewed: boolean;
	thumbnail: string | null;
	source_brand: SourceBrand;
	social_count: number;
};

const GrideView = () => {
	const router = useRouter();
	const { filterConfig, setFilterConfig } = useCurateActivity();
	const status = filterConfig.statusFilter;
	const { setVideoDetailList, setVideosPaginationConfig, setRetryLoading } =
		useCurateActivityTimeline();

	const [openSection, setOpenSection] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [videoLogs, setVideoLogs] = useState<TaskLog[]>([]);

	const [hasMore, setHasMore] = useState(true);
	const [isVideosLoading, setIsVideosLoading] = useState(false);

	const [logsPage, setLogsPage] = useState(0);
	const [hasMoreLogs, setHasMoreLogs] = useState(true);
	const [isLoadingMore, setIsLoadingMore] = useState(false);

	const observerRef = useRef<HTMLDivElement | null>(null);
	const abortControllerRef = useRef<AbortController | null>(null);
	const requestIdRef = useRef(0);

	const resetData = () => {
		setVideoLogs([]);
		setLogsPage(0);
		setHasMoreLogs(true);
	};

	const fetchVideoList = useCallback(
		(page: number = 0, append: boolean = false) => {
			// Increment request ID to track this as the latest request
			requestIdRef.current += 1;
			const currentRequestId = requestIdRef.current;

			// Abort previous request
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}

			// Create new abort controller
			abortControllerRef.current = new AbortController();
			const currentController = abortControllerRef.current;

			// Get taskId from URL if present - use router.query for synchronous access
			const taskIdFromUrl = router.query.taskId as string | undefined;

			const filteredPayload = Object.fromEntries(
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				Object.entries(filterConfig).filter(([key, value]) => {
					// Exclude keyword if taskId is present in URL
					if (key === 'keyword' && taskIdFromUrl) return false;
					if (Array.isArray(value)) return value.length > 0;
					return value !== null && value !== '';
				}),
			);

			// Override task_id with URL value if present, or use filterConfig value
			const taskIdToUse = taskIdFromUrl || filterConfig.task_id;

			const limit = 10;
			const payloadWithPagination = {
				...filteredPayload,
				...(taskIdToUse && { task_id: taskIdToUse }),
				page,
				limit,
			};

			if (append) {
				setIsLoadingMore(true);
			} else {
				setIsLoading(true);
				setOpenSection(null);
			}

			getGeneratedVideoListAPI(payloadWithPagination, { signal: currentController.signal })
				.then(({ code, data }) => {
					// Only update state if this is still the latest request
					if (currentRequestId !== requestIdRef.current) {
						return;
					}

					const logs = data?.logs ?? [];

					if (code !== 200) {
						if (!append) resetData();
						return;
					}

					if (append) {
						setVideoLogs((prev) => [...prev, ...logs]);
					} else {
						setVideoLogs(logs);
					}

					// Check if there are more logs to load
					setHasMoreLogs(logs.length === limit);
					setLogsPage(page);
				})
				.catch((error: any) => {
					if (error.name === 'AbortError' || error.name === 'CanceledError') {
						return;
					}
					// Only reset data if this is the latest request
					if (currentRequestId === requestIdRef.current) {
						if (!append) resetData();
					}
					console.log('Error get from Generated Video List', error);
				})
				.finally(() => {
					// Only clear loading if this is the latest request
					if (currentRequestId === requestIdRef.current) {
						if (append) {
							setIsLoadingMore(false);
						} else {
							setIsLoading(false);
						}
					}
				});
		},
		[filterConfig, router.query.taskId],
	);

	useEffect(() => {
		fetchVideoList(0, false);
	}, [fetchVideoList]);

	// Intersection Observer for infinite scroll
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				const firstEntry = entries[0];
				if (firstEntry.isIntersecting && hasMoreLogs && !isLoading && !isLoadingMore) {
					fetchVideoList(logsPage + 1, true);
				}
			},
			{ threshold: 0.1 },
		);

		if (observerRef.current) {
			observer.observe(observerRef.current);
		}

		return () => {
			if (observerRef.current) {
				// eslint-disable-next-line react-hooks/exhaustive-deps
				observer.unobserve(observerRef.current);
			}
		};
	}, [hasMoreLogs, isLoading, isLoadingMore, logsPage, fetchVideoList]);

	// Intersection Observer for infinite scroll
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				const firstEntry = entries[0];
				if (firstEntry.isIntersecting && hasMoreLogs && !isLoading && !isLoadingMore) {
					fetchVideoList(logsPage + 1, true);
				}
			},
			{ threshold: 0.1 },
		);

		if (observerRef.current) {
			observer.observe(observerRef.current);
		}

		return () => {
			if (observerRef.current) {
				// eslint-disable-next-line react-hooks/exhaustive-deps
				observer.unobserve(observerRef.current);
			}
		};
	}, [hasMoreLogs, isLoading, isLoadingMore, logsPage, fetchVideoList]);

	const loadClipitDetails = useCallback(
		(taskId: string, pageNo: number, limit: number = 10) => {
			// @ts-ignore
			setVideosPaginationConfig({ taskId, pageNo, status, limit });
			setIsVideosLoading(true);
			getVideoDetailsAPI(taskId, pageNo, limit, status)
				.then((data: { code: number; data: TClipItVideo[] | [] }) => {
					if (data.code === 200) {
						if (pageNo === 0) {
							setVideoDetailList(data.data);
						} else {
							setVideoDetailList((prev) => [...prev, ...data.data]);
						}
						// Check if we received fewer items than the limit
						setHasMore(data.data.length === limit);
					}
				})
				.catch(() => {
					// setVideoDetailList([]);
					setHasMore(false);
				})
				.finally(() => setIsVideosLoading(false));
			// eslint-disable-next-line react-hooks/exhaustive-deps
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[status],
	);

	async function updateClipitViewStatus(taskId: string, isViewed: boolean) {
		await updateClipitAPI({ taskId, isViewed })
			.then(() => {
				setVideoLogs((prevLogs) => {
					const index = prevLogs.findIndex((item) => item.task_id === taskId);
					if (index === -1) return prevLogs;

					const updatedLogs = [...prevLogs];

					if (updatedLogs[index].status === 'failed') {
						// Remove failed task
						updatedLogs.splice(index, 1);
					} else {
						// Mark task as viewed
						updatedLogs[index] = {
							...updatedLogs[index],
							is_viewed: isViewed,
						};
					}

					return updatedLogs;
				});
			})
			.catch(() => {
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			});
	}

	const toggleSection = useCallback(
		async (id: string, isViewed: boolean, isFailed: boolean) => {
			setVideoDetailList([]);

			if (openSection !== id && !isViewed && isFailed) {
				updateClipitViewStatus(id, true);
			}

			if (openSection !== id) {
				await loadClipitDetails(id, 0);
			}

			if (!isFailed) setOpenSection((prev) => (prev === id ? null : id));
		},
		[loadClipitDetails, openSection, setVideoDetailList],
	);

	const handleRetry = useCallback(
		async (id: string) => {
			const payload = {
				task_id: id,
			};
			setRetryLoading((prev: any) => ({
				...prev,
				[id]: true,
			}));
			await patchCurateRetryTaskAPI(payload)
				.then((res) => {
					// TODO: [Tracking] - Add tracking event for retry success and failure

					if (res.code === 200) {
						showNotification('Video processing has been restarted.', '');
						// Update filter config to processing status
						setFilterConfig((previous) => ({
							...previous,
							statusFilter: 'processing',
						}));
						// Update URL to processing status
						router.push(
							{
								pathname: router.pathname,
								query: { ...router.query, status: 'processing' },
							},
							undefined,
							{ shallow: true },
						);
					}
				})
				.catch((error) => {
					console.log('Error from video retry', error);
					showNotification(error.response.data.message, '');
				})
				.finally(() => {
					setRetryLoading((prev: any) => ({
						...prev,
						[id]: false,
					}));
				});
		},
		[router, setFilterConfig, setRetryLoading],
	);

	const getSectionType = (taskName: string) => {
		if (taskName.includes('uploads')) return 'upload';
		if (taskName.includes('social_import')) return 'social-import';
		return 'clip-it';
	};

	const renderSectionContent = (type: string) => {
		switch (type) {
			case 'clip-it':
				return (
					<ClipItComponent
						status={status}
						onViewMore={loadClipitDetails}
						hasMore={hasMore}
						isVideosFetching={isVideosLoading}
					/>
				);
			case 'upload':
				return (
					<UploadComponent
						status={status}
						onViewMore={loadClipitDetails}
						hasMore={hasMore}
						isVideosFetching={isVideosLoading}
					/>
				);
			case 'social-import':
				return (
					<SocialImportComponent
						status={status}
						onViewMore={loadClipitDetails}
						hasMore={hasMore}
						isVideosFetching={isVideosLoading}
					/>
				);
			default:
				return null;
		}
	};

	const renderHeader = (
		type: string,
		section: TaskLog,
		isOpen: boolean,
		onToggle: () => void,
		onRetry: () => void,
	) => {
		switch (type) {
			case 'social-import':
				return (
					<SocialImportHeader
						section={section}
						status={section.status}
						isOpen={isOpen}
						onToggle={onToggle}
						onRetry={onRetry}
					/>
				);
			case 'upload':
				return (
					<UploadHeader
						section={section}
						status={section.status}
						isOpen={isOpen}
						onToggle={onToggle}
						onRetry={onRetry}
					/>
				);
			case 'clip-it':
				return (
					<ClipItHeader
						section={section}
						status={section.status}
						isOpen={isOpen}
						onToggle={onToggle}
						onRetry={onRetry}
					/>
				);
			default:
				return null;
		}
	};

	if (isLoading) {
		return (
			<div className='d-flex align-items-center justify-content-center h-100 w-100'>
				<Spinner color='info' />
			</div>
		);
	}

	if (!videoLogs.length && isFilterApplied(filterConfig)) return <NoResultsState />;

	if (!videoLogs.length) {
		return (
			<div className='h-100 d-flex align-items-center justify-content-center p-3 bg-gray-100'>
				<div className='bg-gray-100 rounded-1 text-center'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={Personalization}
						alt='Personalization'
						className='w-100'
						style={{ maxWidth: '1000px', margin: '0 auto' }}
					/>
				</div>
			</div>
		);
	}

	return (
		<>
			{videoLogs.map((section, index) => {
				const type = getSectionType(section.task_name);
				const isOpen = openSection === section.task_id;
				const isLast = index === videoLogs.length - 1;
				const isFailed = section.status === 'failed';

				return (
					<div
						key={section.task_id}
						className={classNames(
							'border rounded mb-3',
							section.status === 'failed'
								? 'border-danger bg-danger-subtle'
								: 'border-gray-300',
						)}
						ref={isLast ? observerRef : null}>
						<Button
							className='w-100 text-start px-0 border-0 bg-transparent'
							onClick={() => {
								if (!isFailed) {
									toggleSection(section.task_id, section.is_viewed, isFailed);
								}
							}}>
							{renderHeader(
								type,
								section,
								isOpen,
								() => toggleSection(section.task_id, section.is_viewed, isFailed),
								() => handleRetry(section.task_id),
							)}{' '}
						</Button>

						{isOpen && status !== 'processing' && (
							<div className='p-4 bg-white border-top rounded-bottom-2'>
								{renderSectionContent(type)}
							</div>
						)}
					</div>
				);
			})}

			{isLoadingMore && (
				<div className='text-center py-3'>
					<Spinner color='info' />
				</div>
			)}
		</>
	);
};

export default GrideView;
