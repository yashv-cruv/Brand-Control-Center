import showNotification from '@components/extras/showNotification';
import { TClipItVideo } from '@type/common/generated-videos-type';
import React, {
	createContext,
	useContext,
	useState,
	ReactNode,
	useMemo,
	Dispatch,
	SetStateAction,
	useCallback,
} from 'react';
import Link from 'next/link';
import { generatePath } from '@hooks/useBrandRouter';
import Icon from '@components/icon/Icon';
import { reviewClipitVideosAPI } from '@lib/api/clipit';
import { TCommunityDetails, useCurateActivity } from './Activity';
import { dashboardPagesMenu } from '../../../../menu';

interface VideosPaginationConfig {
	taskId: string;
	pageNo: number;
	limit: number;
	status_filter: string;
}

type SourceBrand = {
	brand_id: number;
	name: string;
	logo: string;
	subdomain: string;
};

export type TaskLog = {
	task_id: string;
	name: string;
	url: string | null;
	task_name: string;
	source: 'local' | 'url';
	status: 'failed' | 'completed' | 'processing' | string;
	created_at: string;
	total_count: number;
	approved_count: number;
	note: string | null;
	is_viewed: boolean;
	thumbnail: string | null;
	source_brand: SourceBrand;
};

type CurateActivityTimelineContextType = {
	videoDetailList: TClipItVideo[];
	setVideoDetailList: Dispatch<SetStateAction<TClipItVideo[]>>;
	videosPaginationConfig: VideosPaginationConfig;
	setVideosPaginationConfig: Dispatch<SetStateAction<VideosPaginationConfig>>;
	currentCommunityDetails: TCommunityDetails;
	setCurrentCommunityDetails: Dispatch<SetStateAction<TCommunityDetails>>;
	reviewVideosGridView: (
		data: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
		callback?: ({ success }: { success: boolean }) => void,
	) => Promise<void>;
	reviewLoading: boolean;
	retryLoading: Record<string, boolean>;
	setRetryLoading: Dispatch<SetStateAction<Record<string, boolean>>>;
	isRejectModal: boolean;
	setIsRejectModal: React.Dispatch<React.SetStateAction<boolean>>;
	refetchData: () => void;
};

type ReviewLoopPayload = {
	loop_id: string;
	videos: string[];
};

type ReviewVideosParaType<T extends 'approve' | 'reject' | 'restore'> = (T extends
	| 'approve'
	| 'restore'
	? { status: T }
	: { status: T; rejectReason: string }) & {
	loops: ReviewLoopPayload[];
};

// Create context with proper default values (will be overridden by Provider)
const CurateActivityTimelineContext = createContext<CurateActivityTimelineContextType | undefined>(
	undefined,
);

// Custom hook with error handling
export const useCurateActivityTimeline = () => {
	const context = useContext(CurateActivityTimelineContext);
	if (!context) {
		throw new Error('useCurateActivity must be used within a CurateActivityProvider');
	}
	return context;
};

// Provider component
export const CurateActivityTimelineProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { updateStats, setFilterConfig } = useCurateActivity();

	const [videoDetailList, setVideoDetailList] = useState<TClipItVideo[] | []>([]);

	const [videosPaginationConfig, setVideosPaginationConfig] = useState<VideosPaginationConfig>({
		taskId: '',
		pageNo: 0,
		limit: 10,
		status_filter: '',
	});

	const [currentCommunityDetails, setCurrentCommunityDetails] = useState<TCommunityDetails>(null);

	const [reviewLoading, setReviewLoading] = useState(false);
	const [isRejectModal, setIsRejectModal] = useState(false);
	const [retryLoading, setRetryLoading] = useState<Record<string, boolean>>({});

	const refetchData = useCallback(() => {
		// Update to force re-render component
		setFilterConfig((previous) => ({ ...previous }));
	}, [setFilterConfig]);

	const reviewVideosGridView = useCallback(
		async (
			data: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
			callback?: ({ success }: { success: boolean }) => void,
		) => {
			try {
				setReviewLoading(true);

				const response = await reviewClipitVideosAPI(data);

				if (response?.code !== 200) {
					callback?.({ success: false });
					return;
				}
				callback?.({ success: true });

				// Update stats counts once happen any action on video (e.g. Approve, Restore, Reject)
				await updateStats();

				if (response.code === 200) {
					const approvedRejectVideos =
						response.data?.videos
							?.filter((v: any) => v.status === 'approved' || 'rejected' || 'restore')
							.map((v: any) => v.video_uuid) || [];

					if (data.status === 'approve') {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								Video has been posted!
							</>,
							<>
								Your video has been posted{' '}
								<Link
									href={generatePath(dashboardPagesMenu.curate.path)}
									// href={`/${dashboardPagesMenu.curate.path}`}
									className='text-white ms-1'>
									Go to Activity
								</Link>
							</>,
						);
					}
					if (data.status === 'restore') {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								Videos have been restored
							</>,
							<>
								Selected videos have been restored, to approve posts{' '}
								<Link
									href={generatePath(dashboardPagesMenu.curate.path)}
									// href={`/${dashboardPagesMenu.curate.path}`}
									className='text-white'>
									Go to Activity
								</Link>
							</>,
						);
					}
					if (data.status === 'reject') {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								Video has been rejected
							</>,
							<>
								Video has been rejected and your feedback has been submitted{' '}
								<Link
									href={generatePath(dashboardPagesMenu.curate.path)}
									// href={`/${dashboardPagesMenu.curate.path}`}
									className='text-white'>
									Go to Activity
								</Link>
							</>,
						);
					}

					setVideoDetailList((prevVideos) =>
						prevVideos.filter((video) => !approvedRejectVideos.includes(video.id)),
					);

					refetchData();
				}
			} catch (error) {
				callback?.({ success: false });
				console.error('Error reviewing videos:', error);
				showNotification('Error', 'Something went wrong while reviewing videos.');
			} finally {
				setReviewLoading(false);
				setIsRejectModal(false);
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[currentCommunityDetails?.name, videosPaginationConfig],
	);

	const value = useMemo(
		() => ({
			videoDetailList,
			setVideoDetailList,
			videosPaginationConfig,
			setVideosPaginationConfig,

			currentCommunityDetails,
			setCurrentCommunityDetails,

			reviewVideosGridView,
			reviewLoading,

			setRetryLoading,
			retryLoading,

			setIsRejectModal,
			isRejectModal,

			updateStats,
			refetchData,
		}),
		[
			videoDetailList,
			videosPaginationConfig,

			currentCommunityDetails,
			setCurrentCommunityDetails,

			reviewVideosGridView,
			reviewLoading,

			setRetryLoading,
			retryLoading,

			setIsRejectModal,
			isRejectModal,

			updateStats,
			refetchData,
		],
	);

	return (
		<CurateActivityTimelineContext.Provider value={value}>
			{children}
		</CurateActivityTimelineContext.Provider>
	);
};
