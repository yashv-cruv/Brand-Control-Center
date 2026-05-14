import { FC, useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import classNames from 'classnames';
import { FileUploader } from 'react-drag-drop-files';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { CardBody, CardFooter } from '@components/bootstrap/Card';
import showNotification from '@components/extras/showNotification';
import PaginationButtons, { dataPagination } from '@components/PaginationButtons';
import CustomSelect from '@components/CustomSelect';
import Input from '@components/bootstrap/forms/Input';
import { Close } from '@components/icon/material-icons';
import Spinner from '@components/bootstrap/Spinner';
import Alert from '@components/bootstrap/Alert';
import GenericModal from '@components/GenericModal';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { formatInitialValues } from '@common/partial/SocialImport/functions';
import S3BucketConnectModal from '@common/partial/CloudStoragePickers/S3BucketConnectModal';
import { getMediaDurationFromMediaURL } from '@common/function/getMediaDuration';
import ImportActionsFooter from '@common/partial/ImportActionsFooter';
import SchedulePostModal from '@common/partial/SocialImport/Scheduler/SchedulePostModal';
import { useCommunitySelection } from '@common/partial/CommunityDropdown/useCommunitySelection';
import {
	isUploaderActive,
	UploadItem,
	UploadStatusTracker,
	useFileUploadStyles,
} from '@common/partial/FileUploadComponents';
import { hasPermission } from '@common/function/permissionUtils';
import VideoConfigureOptions from '@common/partial/EngageEngine/ImportVideos/ClipIt/VideoConfigureOptions';
import {
	getTokenFromSession,
	GoogleFilePicker,
	IDocument,
} from '@common/partial/CloudStoragePickers/Google';
import { loadDropboxApi } from '@common/partial/CloudStoragePickers/dropboxPicker';
import SchedulerModal from '@common/partial/SocialImport/Scheduler/SchedulerModal';
import { CommunityGroupMap } from '@common/partial/CommunityDropdown/type';
import { modalConfigs } from '@common/data/modalConfigs';
import { getCurrentTimeZoneOption } from '@common/data/timeUtils';
import schedulerMessages from '@common/partial/SocialImport/Scheduler/toastMsg';
import { SchedulerList } from '@common/partial/SocialImport/Scheduler/type';
import QueryParameter, {
	initialQueryParamsValues,
} from '@common/partial/SocialImport/QueryParameter';
import { TQueryParamsFormValues } from '@common/partial/SocialImport/type';
import Authorisation, {
	initialAuthorisationValues,
} from '@common/partial/SocialImport/Authorisation';
import FieldValidation from '@common/partial/SocialImport/FieldValidation';
import FormatModal from '@common/partial/SocialImport/FormatModal';
import { getUploadSource } from '@common/partial/SocialImport/Scheduler/functions';
import { useOptionsStore } from '@providers/store';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { flexibleUrlRegex } from '@lib/regex';
import { postSchedulerAPI } from '@lib/api/scheduler';
import { getDataSourceS3storageAPI } from '@lib/api/v2/brand';
import { AllowedVideoFileFormats } from '@lib/file-extensions';
import {
	deleteUploadedVideoAPI,
	importVideosAPI,
	uploadVideoAPI,
	uploadVideosFromLocalAPI,
} from '@lib/api/bulkuploads';
import {
	checkRssUrlAPI,
	getRssSchedulersListAPI,
	onlyImportRssUrlAPI,
	uploadRssUrlAPI,
} from '@lib/api/rssFeed';
import { subMenus, dashboardPagesMenu } from '../../../../../menu';

/* ------------------------------------------------------------------ */
/* PROPS                                                              */
/* ------------------------------------------------------------------ */
interface IFilesUploadProps {
	onFileAdd: (files: TFileObject[]) => void;
	onRemoveFile?: (remove: boolean) => void;
	uploadedFiles: TFileObject[];
	maxFileSize: number;
	updateUploadedList: any;
	communityId?: string;
	groupId?: string;
}

/* Local File Object */
type TFileObject = {
	timeStampName: string;
	file: {
		lastModified: number;
		lastModifiedDate: Date;
		name: string;
		size: number;
		type: string;
		webkitRelativePath: string;
	};
};

/* Upload Status Tracking */
type TFileStatus = {
	name: string;
	status: 'success' | 'error' | 'warning' | 'uploading' | 'canceled';
	percentage: number;
};

const SCHEDULE_DAILY_RUN_TIME = '11:00 AM';

/**
 * RSS and Multiple Files Upload
 * ------------------------------------------------------------------
 * Direct import Sections:
 * - S3 bucket connect modal
 * - Schedule post modal
 * - Schedule modal
 * - Import and schedule modal
 * - RSS / URL Upload Section
 * - Drag and drop file uploader
 * - Uploaded File's list
 * - Video configure section
 * - Footer actions (community and group selection)
 */
const MultipleFilesUpload: FC<IFilesUploadProps> = ({
	onFileAdd,
	onRemoveFile,
	uploadedFiles,
	maxFileSize,
	updateUploadedList,
	communityId,
	groupId,
}) => {
	const router = useBrandRouter();
	const types = AllowedVideoFileFormats.map((item) => item.extension);
	const { track } = useRudderEvents();
	const styles = useFileUploadStyles();
	const brand = useOptionsStore((state) => state.brand);

	/* ------------------------------------------------------------------ */
	/* Upload Store                                                       */
	/* ------------------------------------------------------------------ */
	const {
		cloudUploadeFiles,
		currentTaskDetails,
		setCloudUploadedFiles,
		setCurrentTaskDetails,
		resetCurrentTaskDetails,
	} = useEeUploadStore();
	const { setSelectedCommunityIds, setSelectedLoopIds } = useEeUploadStore();

	/* ------------------------------------------------------------------ */
	/* Local State                                                        */
	/* ------------------------------------------------------------------ */
	const [fileError, setFileError] = useState('');
	const [isUploaderDisabled, setIsUploaderDisabled] = useState(false);
	const [fileStatuses, setFileStatuses] = useState<TFileStatus[]>([]);
	const [cancelTokenSources, setCancelTokenSources] = useState<{ [key: string]: any }>({});
	const [itemToRemove, setItemToRemove] = useState({ fileId: '', status: '' });
	const [isImporting, setIsImporting] = useState(false);
	const [paginationConfig, setPaginationConfig] = useState({
		pageNo: 1,
		limit: 10,
	});
	const [openSchedulePost, setOpenSchedulePost] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [openScheduleModal, setOpenScheduleModal] = useState(false);
	const [linkInputValue, setLinkInputValue] = useState<any>(null);
	const [urlType, setUrlType] = useState<'rss' | 'json' | 'xml'>('rss');
	const [communityGroupMaps, setCommunityGroupMaps] = useState<CommunityGroupMap[]>([]);
	const [openImportAndSchedule, setOpenImportAndSchedule] = useState(false);
	const [reloadCommunity, setReloadCommunity] = useState(false);
	const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
	const [schedulerId, setSchedulerId] = useState<string>('');

	/* ------------------------------------------------------------------ */
	/* Community & Group selection hook                                   */
	/* ------------------------------------------------------------------ */
	const communitySelection = useCommunitySelection({
		initialSourceId: schedulerId ?? '',
		limit: 10,
		sourecePlatform: 'DS',
		enabledApiCall: (openScheduleModal && communityGroupMaps.length === 0) || reloadCommunity,
	});

	/* ------------------------------------------------------------------ */
	/* Video Configuration                                                */
	/* ------------------------------------------------------------------ */
	const [videoConfigOptions, setVideoConfigOptins] = useState({
		caption: false,
		title: false,
		bg_music: false,
		smart_crop: false,
		clickbait_thumbnail: false,
		description: false,
		custom_caption_style: null,
	});

	const uploaderContainerRef = useRef(null);

	const cloudCurrentPageData = dataPagination(
		cloudUploadeFiles,
		paginationConfig.pageNo,
		paginationConfig.limit,
	);

	const localFilesCurrentPageData = dataPagination(
		uploadedFiles,
		paginationConfig.pageNo,
		paginationConfig.limit,
	);

	const localFileCount = uploadedFiles?.length;
	const cloudFileCount = cloudUploadeFiles?.length;

	const updateFileStatus = useCallback(
		(
			fileName: string,
			status: TFileStatus['status'],
			percentage: number = 0,
			error?: string,
		) => {
			setFileStatuses((prevStatuses) =>
				prevStatuses.map((fileStatus) =>
					fileStatus.name === fileName
						? { ...fileStatus, status, percentage, error }
						: fileStatus,
				),
			);
		},
		[],
	);

	/* ------------------------------------------------------------------ */
	/* validate filename for security                                     */
	/* ------------------------------------------------------------------ */
	const isValidFilename = (filename: string): boolean => {
		// Check for null bytes (%00, \0)
		if (filename.includes('\0') || filename.includes('%00')) {
			return false;
		}

		// Check for empty filename
		if (!filename || filename.trim() === '') {
			return false;
		}

		// Make sure the extension matches allowed formats without any manipulation
		const fileExt = filename.split('.').pop()?.toLowerCase();
		const allowedExts = AllowedVideoFileFormats.map((item) =>
			item.extension.replace('.', '').toLowerCase(),
		);

		if (!fileExt || !allowedExts.includes(fileExt)) {
			return false;
		}

		// Check for suspicious patterns like double extensions (e.g. file.php.mp4)
		const nameParts = filename.split('.');
		if (nameParts.length > 2) {
			const suspiciousExts = ['php', 'exe', 'js', 'html', 'htm', 'asp', 'jsp', 'sh', 'bat'];
			for (let i = 0; i < nameParts.length - 1; i += 1) {
				if (suspiciousExts.includes(nameParts[i].toLowerCase())) {
					return false;
				}
			}
		}

		return true;
	};

	/* ------------------------------------------------------------------ */
	/* File Status Helpers                                                */
	/* ------------------------------------------------------------------ */
	const appendFileKeys = useCallback(
		(fileName: string, id: string, url: string, mimetype: string, size: number) => {
			setFileStatuses((prevStatuses) =>
				prevStatuses.map((fileStatus) =>
					fileStatus.name === fileName
						? { ...fileStatus, id, url, mimetype, size }
						: fileStatus,
				),
			);
		},
		[],
	);

	const handleFileUpload = (item: TFileObject) => {
		uploadVideosFromLocalAPI(
			item.file,
			item.timeStampName,
			setCancelTokenSources,
			updateFileStatus,
			appendFileKeys,
		).catch(() => {
			updateFileStatus(item.timeStampName, 'error');
		});
	};

	/* ------------------------------------------------------------------ */
	/* Local File Upload                                                  */
	/* ------------------------------------------------------------------ */
	const handleChange = async (newFiles: TFileObject[]) => {
		setFileError('');
		const filesArray = Array.from(newFiles);

		if (filesArray.length > 10) {
			setFileError('You can only upload a maximum of 10 files.');
			return;
		}
		// Add before processing files
		const validFiles: any[] = [];
		const invalidFiles: any[] = [];

		filesArray.forEach((item: any) => {
			if (!isValidFilename(item?.name)) {
				invalidFiles.push(item?.name);
			} else {
				validFiles.push(item);
			}
		});

		if (invalidFiles.length > 0) {
			setFileError(
				`Invalid filename(s) detected: ${invalidFiles.join(
					', ',
				)}. File names cannot contain null bytes or have multiple extensions.`,
			);
			if (validFiles.length === 0) {
				return; // Stop if no valid files remain
			}
		}

		const transformedFilesArray = filesArray.map((item: any) => {
			const timeStampName = `${item?.name
				.split('.')
				.slice(0, -1)
				.join('.')
				.replace(/\s+/g, '')}_${Date.now()}.${item?.name.split('.').pop()}`;
			return {
				timeStampName,
				file: item,
			};
		});

		const newFileStatuses = transformedFilesArray.map((fileObj) => ({
			name: fileObj.timeStampName,
			status: 'uploading',
			percentage: 0,
		}));
		setFileStatuses((prevStatuses: any) => [...prevStatuses, ...newFileStatuses]);
		onFileAdd([...uploadedFiles, ...transformedFilesArray]);

		transformedFilesArray.forEach(async (fileObj) => {
			const { file, timeStampName } = fileObj;
			// Max file size upto 2 GB
			if (file?.size >= maxFileSize * 1024 * 1024 * 1024) {
				updateFileStatus(timeStampName, 'error', 0, 'File size too big');
				return;
			}
			await handleFileUpload(fileObj);
		});
		if (onRemoveFile) onRemoveFile(true);
	};

	/* ------------------------------------------------------------------ */
	/* File Remove, Status, Percentage, error message and count handling  */
	/* ------------------------------------------------------------------ */
	const handleFileRemove = (index: number) => {
		const updatedFiles = uploadedFiles.filter((_, i) => i !== index);
		const removedFile = uploadedFiles[index];
		setFileStatuses((prevStatuses) =>
			prevStatuses.filter((status) => status.name !== removedFile.timeStampName),
		);
		onFileAdd(updatedFiles);
		setIsUploaderDisabled(false);

		if (cancelTokenSources[removedFile.timeStampName]) {
			cancelTokenSources[removedFile.timeStampName].cancel('Upload canceled by user');
		}
		if (onRemoveFile) onRemoveFile(true);
	};

	const getFileStatus = (fileName: string) => {
		const fileStatus = fileStatuses.find((status) => status.name === fileName);
		return fileStatus ? fileStatus.status : 'success';
	};

	const getFilePercentage = (fileName: string) => {
		const fileStatus = fileStatuses.find((status) => status.name === fileName);
		return fileStatus ? fileStatus.percentage : 0;
	};

	const getFileErrorMessage = (fileName: string) => {
		const fileStatus = fileStatuses.find((status) => status.name === fileName);
		// @ts-ignore
		return fileStatus ? fileStatus?.error : '';
	};

	// UPLOADED FILES COUNT
	const totalFilesCount = fileStatuses.filter(
		(el) => el.status === 'uploading' || el.status === 'success',
	).length;
	const pendingFileCount = fileStatuses.filter((el) => el.status === 'success').length;

	/* ------------------------------------------------------------------ */
	/* DELETE UPLOADED FILES                                              */
	/* ------------------------------------------------------------------ */
	const handleRemoveItem = (taskId: string, fileId: string) => {
		setItemToRemove({ fileId, status: 'loading' });
		const isLastFiles = cloudUploadeFiles[cloudFileCount - 1];
		deleteUploadedVideoAPI(taskId, fileId)
			.then((data) => {
				if (data.code === 200) {
					setCloudUploadedFiles(
						cloudUploadeFiles.filter((item: any) => item.id !== fileId),
					);

					if (isLastFiles.id === fileId) {
						resetCurrentTaskDetails();
					}
				}
			})
			.catch((error) => {
				console.log('ERROR IN UPLOADED VIDEO API::', error);
			})
			.finally(() => setItemToRemove({ fileId: '', status: '' }));
	};

	/* ------------------------------------------------------------------ */
	/* IMPORT VIDEOS FROM LOCAL                                           */
	/* ------------------------------------------------------------------ */
	const handleImportLocalFiles = () => {
		setIsImporting(true);
		const filterSuccessFiles = fileStatuses.filter((item) => item.status === 'success');
		uploadVideoAPI({ files: filterSuccessFiles, source: 'local' })
			.then((data) => {
				if (data.code === 202) {
					importVideosAPI({
						// selectedCommunityId: communitySelection.selectedCommunityIds ?? [],
						// selectedLoopId: communitySelection.selectedGroupIds ?? [],
						community_group_mapping: communitySelection.communityGroupMapping,
						source: 'local',
						taskId: data.data.task_id,
						settings: videoConfigOptions,
					})
						.then(async (res: any) => {
							// Reset community and group selection after successful import
							setSelectedCommunityIds([]);
							setSelectedLoopIds([]);
							if (res.code === 201) {
								showNotification(
									'Video import is in progress',
									<>
										Your videos are being imported from uploads, view progress{' '}
										<Link
											href={router.generatePath(
												dashboardPagesMenu.curate.subMenu.dlUploads.path,
											)}
											className='text-white'>
											here
										</Link>
									</>,
								);
								resetCurrentTaskDetails();
								setFileStatuses([]);
								onFileAdd([]);
								track('BulkUploadInitiated', {
									uploaded_from: 'Computer',
									total_files_uploaded: filterSuccessFiles.length,
									uploaded_files: filterSuccessFiles,
								});
								await router.push(
									`${dashboardPagesMenu.curate.subMenu.activity.path}?view=grid&status=processing`,
								);
							}
						})
						.catch((error) => console.error('IMPORT VIDEOS ERROR::', error))
						.finally(() => setIsImporting(false));
				}
			})
			.catch(() => {
				showNotification('Error Occurred', 'Please try again later.');
				setIsImporting(false);
			});
	};

	/* ------------------------------------------------------------------ */
	/* IMPORT VIDEOS FROM CLOUD's                                         */
	/* ------------------------------------------------------------------ */
	const handleImportCloudFiles = () => {
		const uploadSource = cloudUploadeFiles[0]?.source;
		setIsImporting(true);
		importVideosAPI({
			// selectedCommunityId: communitySelection.selectedCommunityIds ?? [],
			// selectedLoopId: communitySelection.selectedGroupIds ?? [],
			community_group_mapping: communitySelection.communityGroupMapping,
			source: uploadSource,
			taskId: currentTaskDetails?.taskId,
			settings: videoConfigOptions,
		})
			.then(async (res: any) => {
				if (res.code === 201) {
					showNotification(
						'Videos fetched successfully!',
						'Your videos are being imported from your uploads.',
					);
					// Reset community and group selection after successful import
					setSelectedCommunityIds([]);
					setSelectedLoopIds([]);
					track('BulkUploadInitiated', {
						uploaded_from: uploadSource,
						total_files_uploaded: cloudFileCount,
						uploaded_files: cloudUploadeFiles,
					});
					resetCurrentTaskDetails();
					setCloudUploadedFiles([]);
					await router.push(
						`${dashboardPagesMenu.curate.subMenu.activity.path}?view=grid&status=processing`,
					);
				}
			})
			.catch(() => showNotification('Error Occurred', 'Please try again later.'))
			.finally(() => setIsImporting(false));
	};

	// CHOOSE FILES FROM G-DRIVE
	const handleGoogleFileSelect = async (docs: IDocument[]) => {
		if (!docs) {
			console.log('No google docs found');
			return;
		}

		if (docs.length > 100) {
			setFileError('You can only upload a maximum of 100 files.');
			return;
		}

		setFileError('');
		let filesPayload = docs.map((item) => ({
			id: item.id,
			name: item.name,
			url: item.url,
			duration: item.duration,
			size: item.sizeBytes,
			mimetype: item.mimeType,
			// error: 'string',
		}));

		const oversizedFiles = filesPayload.filter(
			(file: { size: number }) => file.size >= maxFileSize * 1024 * 1024 * 1024,
		);

		if (oversizedFiles.length > 0) {
			showNotification(
				'File size is too big!',
				`Please upload files under ${maxFileSize}GB.`,
			);
			filesPayload = filesPayload.filter(
				(file: { size: number }) => file.size < maxFileSize * 1024 * 1024 * 1024,
			);
		}

		if (filesPayload.length > 0) {
			try {
				const response = await uploadVideoAPI({
					files: filesPayload,
					source: 'gdrive',
					...(getTokenFromSession() && { accessToken: getTokenFromSession() }),
					taskId: currentTaskDetails?.taskId,
				});

				setCurrentTaskDetails(response.data.task_id, 'gdrive');
				updateUploadedList();
			} catch (error) {
				console.error('Error uploading video:', error);
			}
		}
	};

	useEffect(() => {
		// Init dropbox api's
		if (!document.getElementById('dropboxjs')) {
			loadDropboxApi();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	/* ------------------------------------------------------------------ */
	/* DROPBOX                                                            */
	/* ------------------------------------------------------------------ */
	const openDropboxChooser = () => {
		// Define options for the Dropbox chooser
		const options = {
			success: async (selectedFiles: any) => {
				// @ts-ignore
				if (selectedFiles.length > 100) {
					setFileError('You can only upload a maximum of 100 files.');
					return;
				}

				const filesPayload = await Promise.all(
					selectedFiles.map(async (item: any) => {
						let duration = 0;
						// Check media duration
						try {
							duration = await getMediaDurationFromMediaURL(item.link);
						} catch (error) {
							console.error('Error fetching media duration:', error);
						}
						return {
							id: item.id,
							name: item.name,
							url: item.link,
							duration: Math.round(duration),
							size: item.bytes,
							mimetype: 'video/mp4',
						};
					}),
				);
				setFileError('');
				try {
					const response = await uploadVideoAPI({
						files: filesPayload,
						source: 'dropbox',
						taskId: currentTaskDetails?.taskId,
					});
					setCurrentTaskDetails(response.data.task_id, 'dropbox');
					updateUploadedList(); // Refresh the uploaded list after success
				} catch (error) {
					console.error('Error uploading video:', error); // Proper error handling
				}
			},
			cancel: () => {
				console.log('Dropbox Chooser was closed or canceled.');
			},
			linkType: 'direct', // "preview" or "direct"
			multiselect: true, // Allow multiple file selection
			extensions: types, // File types allowed
			sizeLimit: 2000000000, // 2 GB
		};

		// @ts-ignore
		if (window.Dropbox) {
			// @ts-ignore
			window.Dropbox.choose(options); // Open Dropbox Chooser in the same window
		} else {
			console.error('Dropbox script is not loaded');
		}
	};

	/* ------------------------------------------------------------------ */
	/* FILE UPLOAD STATUS HELPER                                          */
	/* ------------------------------------------------------------------ */
	const hasUploadedFiles = fileStatuses.some((item) => item.status === 'success');
	const noFilesUploading = fileStatuses.some((item) => item.status === 'uploading');

	const hasCompletedCloudFiles = cloudUploadeFiles.some(
		(item: any) => item.status === 'completed',
	);
	const noPendingCloudFiles = cloudUploadeFiles.some((item: any) => item.status === 'pending');

	const enableImportButton =
		(fileStatuses.length > 0 && !noFilesUploading && hasUploadedFiles) ||
		(cloudFileCount > 0 && !noPendingCloudFiles && hasCompletedCloudFiles);

	/* ------------------------------------------------------------------ */
	/* S3 BUCKET                                                          */
	/* ------------------------------------------------------------------ */
	const [connectS3Modal, setConnectS3Modal] = useState<{ isOpen: boolean; action: any }>({
		isOpen: false,
		action: null,
	});
	const [s3UploadPath, setS3UploadPath] = useState('');

	const checkS3Connected = async () => {
		const { data: s3StorageRes } = await getDataSourceS3storageAPI();
		const isStorageConnected = s3StorageRes?.find(
			({ type, path }: { type: number; path: string }) => type === 3 && path,
		);
		setS3UploadPath(isStorageConnected?.path);
		if (isStorageConnected) {
			setConnectS3Modal({ isOpen: true, action: 'fetch_data_from_s3' });
		} else {
			setConnectS3Modal({ isOpen: true, action: 'connect_s3_storage' });
		}
	};

	const totalCloudFilesCount = cloudUploadeFiles.filter(
		(el: any) => el.status === 'pending' || el.status === 'completed',
	).length;
	const uploadedCloudFileCount = cloudUploadeFiles.filter(
		(el: any) => el.status === 'completed',
	).length;

	/* --------------------------------------------------------------------------- */
	/* Update the upload progress percentage for files being uploaded to the cloud */
	/* --------------------------------------------------------------------------- */
	useEffect(() => {
		// Check if there are any files with the 'pending' upload status
		// RSS tasks are already handled — no polling needed
		const isRssSource = currentTaskDetails?.source === 'rss';
		const hasPendingUploads =
			!isRssSource && cloudUploadeFiles.some((file: any) => file.status === 'pending');

		// Store the interval ID for later clearing
		let uploadStatusIntervalId: NodeJS.Timeout | null = null;

		if (hasPendingUploads) {
			// Set an interval to periodically update the uploaded list every 10 seconds
			uploadStatusIntervalId = setInterval(() => {
				updateUploadedList();
			}, 10000);
		}

		// Cleanup function to clear the interval when no longer needed or when component unmounts
		return () => {
			if (uploadStatusIntervalId) {
				clearInterval(uploadStatusIntervalId);
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cloudUploadeFiles]);

	const shouldDisableUploader = (type: 'local' | 'gdrive' | 'dropbox' | 's3') => {
		return isUploaderActive(
			type,
			localFileCount,
			cloudFileCount,
			isImporting,
			cloudFileCount > 0 ? cloudUploadeFiles[0]?.source : null,
		);
	};

	/* ------------------------------------------------------------------ */
	/* PREPARE PAYLOAD                                                    */
	/* ------------------------------------------------------------------ */
	const handleScheduleProceed = async (values?: any) => {
		if (!values) return;

		try {
			setIsLoading(true);

			// 1️Build posting payload
			const posting = {
				posting_type: values.type,
				...(values.type === 'scheduled' && {
					frequency: {
						frequency_type: 'custom',
						date_time: new Date(values.scheduleDate).toISOString(),
						time_zone: values.timeZone,
					},
				}),
			};

			const uploadSource = cloudUploadeFiles[0]?.source;

			// 3Resolve source
			const source: any = fileStatuses?.length > 0 ? 'local' : uploadSource;

			// 4Upload files (only for url / local)
			let resolvedTaskId: string | undefined;

			// If local → upload first to generate taskId
			if (source === 'local') {
				const files = fileStatuses.filter((item) => item.status === 'success');

				const uploadRes = await uploadVideoAPI({ files, source });

				if (uploadRes.code !== 202) {
					throw new Error('Upload failed');
				}

				resolvedTaskId = uploadRes.data.task_id;
			} else {
				// If cloud → use existing taskId
				resolvedTaskId = currentTaskDetails?.taskId;
			}

			// Final payload
			const finalPayload = {
				taskId: resolvedTaskId,
				source,
				community_group_mapping: communitySelection.communityGroupMapping,
				settings: videoConfigOptions,
				posting,
			};

			// 6️⃣ Schedule API
			const res = await importVideosAPI(finalPayload);

			if (res.code === 201) {
				showNotification(
					<>
						<Icon icon='check' color='success' size='lg' className='me-2' />
						Post scheduled successfully!
					</>,
					'Your post will be published as per the selected schedule.',
				);
				setCloudUploadedFiles([]);
				resetCurrentTaskDetails();
				setFileStatuses([]);
				onFileAdd([]);
				setOpenSchedulePost(false);
				router.push(`/${subMenus.activity}?view=grid&status=processing`);
			}
		} catch (err) {
			console.error('Schedule failed:', err);
			showNotification('Failed to schedule post. Please try again.', '');
		} finally {
			setIsLoading(false);
		}
	};

	/* ------------------------------------------------------------------ */
	/* Preserve selected communities when scheduler closes                */
	/* ------------------------------------------------------------------ */
	useEffect(() => {
		if (!openScheduleModal && communitySelection) {
			setCommunityGroupMaps(communitySelection.communityGroupMapping);
		}
	}, [communitySelection, openScheduleModal]);

	/* ------------------------------------------------------------------ */
	/* RSS, JSON and XML                                                  */
	/* ------------------------------------------------------------------ */
	const [initialData, setInitialData] = useState<
		{ value: string; kind: 'rss' | 'json' | 'xml'; children: never[] }[]
	>([]);
	const [fieldValue, setFieldValue] = useState('');
	const [fieldError, setFieldError] = useState('');
	const [requiredFieldError, setRequiredFieldError] = useState('');
	const [urlIsExist, setUrlIsExist] = useState(false);
	const [urlLoading, setUrlLoading] = useState(false);
	const [parameterValues, setParameterValues] =
		useState<TQueryParamsFormValues>(initialQueryParamsValues);
	const [authorisationValues, setAuthorisationValues] = useState<any>(initialAuthorisationValues);
	const [hasAuthorisationError, setHasAuthorisationError] = useState(false);
	const [hasQueryParamError, setHasQueryParamError] = useState(false);
	const [fieldValidationLoading, setFieldValidationLoading] = useState(false);
	const [schedulerList, setSchedulerList] = useState<SchedulerList[]>([]);

	// When the stats API returns files with source === 'rss', pre-populate the RSS input
	useEffect(() => {
		if (
			currentTaskDetails?.source === 'rss' &&
			cloudUploadeFiles?.length > 0 &&
			cloudUploadeFiles[0]?.url &&
			!fieldValue
		) {
			const rssUrl = cloudUploadeFiles[0].url;
			setFieldValue(rssUrl);
			setLinkInputValue({ url: rssUrl });
			setUrlIsExist(true);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentTaskDetails, cloudUploadeFiles]);

	useEffect(() => {
		if (linkInputValue && urlType) {
			setInitialData([
				{
					value: linkInputValue?.url,
					kind: urlType,
					children: [],
				},
			]);
		} else {
			setInitialData([]);
		}
	}, [linkInputValue, urlType]);

	// reload community list when schedule modal opens and closes modal
	useEffect(() => {
		setReloadCommunity((prev) => !prev);
	}, [openScheduleModal]);

	/* ------------------------------------------------------------------
  URL validation, upload, and state update
	------------------------------------------------------------------ */
	const checkAndUploadUrl = async (url: string, authValues: typeof authorisationValues) => {
		setFieldError('');
		setUrlLoading(true);

		try {
			const apiSource = getUploadSource(urlType);

			const pauloadURL = {
				url,
				source: apiSource,
				...(authValues?.is_authorisation_available && {
					is_authorisation_available: true,
					authorization: authValues.authorization,
				}),
			};

			const res = await checkRssUrlAPI(pauloadURL);

			if (res.code !== 200) {
				setFieldError('Something went wrong. Please try again.');
				setUrlIsExist(false);
				return;
			}

			if (res.data.error) {
				setFieldError(res.data.error);
				setUrlIsExist(false);
				return;
			}

			const payload = {
				url,
				source: urlType,
				mimetype: 'video/mp4',
			};

			const response: any = await uploadRssUrlAPI({ files: [payload] });

			setLinkInputValue(payload);
			setCurrentTaskDetails(response?.data?.task_id, 'rss');

			setUrlIsExist(true);
		} catch (error) {
			console.error('RSS IMPORT ERROR::', error);
			setFieldError('Unable to fetch feed details. Please check the URL and try again.');
			setLinkInputValue(null);
			setUrlIsExist(false);
		} finally {
			setUrlLoading(false);
		}
	};

	const handleOnChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		if (!value) {
			setFieldError('');
			setFileError('');
			setFieldValue('');
			setParameterValues(initialQueryParamsValues);
			setAuthorisationValues(initialAuthorisationValues);
		} else if (value !== fieldValue) {
			setParameterValues(initialQueryParamsValues);
			setAuthorisationValues(initialAuthorisationValues);
		}
		setFieldValue(value);

		// If user clears the input while an RSS task is loaded, reset the store
		if (!value && currentTaskDetails?.source === 'rss') {
			setCloudUploadedFiles([]);
			resetCurrentTaskDetails();
			setUrlIsExist(false);
			setLinkInputValue(null);
			return;
		}

		// Validate URL
		if (!flexibleUrlRegex.test(value) && value) {
			setFieldError('The link you entered is invalid, please try again with a different URL');
			setLinkInputValue(null);
			setUrlIsExist(false);
			return;
		}

		if (value) await checkAndUploadUrl(value, authorisationValues);
	};

	/* ------------------------------------------------------------------ */
	/* Fetch schedules list                                            */
	/* ------------------------------------------------------------------ */
	const fetchSchedulesList = () => {
		getRssSchedulersListAPI()
			.then((res) => {
				if (res.code === 200) {
					setSchedulerList(res.data);
				}
			})
			.catch(() => {
				console.log('Something went wrong', 'while fetching the schedule lis.');
			});
	};

	useEffect(() => {
		fetchSchedulesList();
		setReloadCommunity(true);
	}, []);

	const resetAllState = () => {
		fetchSchedulesList();
		setReloadCommunity((prev) => !prev);
		communitySelection.resetSelection();
		setInitialData([]);
		setCommunityGroupMaps([]);
		setFieldValue('');
		setLinkInputValue(null);
		setUrlType('rss');
		setUrlIsExist(false);
		setOpenScheduleModal(false);
		setParameterValues(initialQueryParamsValues);
		setAuthorisationValues(initialAuthorisationValues);
		setHasAuthorisationError(false);
		setHasQueryParamError(false);
		setFieldMapping({});
		setSchedulerId('');
		if (currentTaskDetails?.source === 'rss') {
			setCloudUploadedFiles([]);
			resetCurrentTaskDetails();
		}
	};

	const handleOnClear = () => {
		setFieldValue('');
		setFileError('');
		setFieldError('');
		setLinkInputValue(null);
		setUrlIsExist(false);
		setFieldMapping({});
		setSchedulerId('');
		setParameterValues(initialQueryParamsValues);
		setAuthorisationValues(initialAuthorisationValues);
		if (currentTaskDetails?.source === 'rss') {
			setCloudUploadedFiles([]);
			resetCurrentTaskDetails();
		}
	};

	// handle disable state for import button
	const isImportDisabled =
		isImporting ||
		fieldValidationLoading ||
		urlLoading ||
		hasAuthorisationError ||
		!!fieldError ||
		!!requiredFieldError ||
		hasQueryParamError ||
		communitySelection.selectedCommunityIds.length === 0 ||
		(!enableImportButton && !linkInputValue) ||
		!hasPermission('import', ['create', 'edit']);

	// handle disable state for schedule button
	const isScheduleDisabled =
		// eslint-disable-next-line no-nested-ternary
		noFilesUploading ||
		fieldValidationLoading ||
		urlLoading ||
		hasAuthorisationError ||
		hasQueryParamError ||
		!!fieldError ||
		!!requiredFieldError ||
		// (!enableImportButton && !urlIsExist && !!fieldError) ||
		(enableImportButton && communitySelection.selectedCommunityIds.length === 0)
			? true
			: schedulerList.length > 0
				? false
				: isImporting || !hasPermission('import', ['create', 'edit']);

	// handle button name as per number of schedule
	const scheduleButtonText =
		schedulerList?.length > 0 && !urlIsExist && localFileCount === 0 && cloudFileCount === 0
			? `Schedules(${schedulerList?.length})`
			: 'Schedule';

	return (
		<>
			{/* --------------------- S3 bucket connect modal -------------------- */}
			<S3BucketConnectModal
				metadata={{
					communityId: communitySelection.selectedCommunityIds ?? [],
					loopId: communitySelection.selectedGroupIds ?? [],
				}}
				storagePath={s3UploadPath ?? ''}
				action={connectS3Modal.action}
				isOpen={connectS3Modal.isOpen}
				setIsOpen={() => setConnectS3Modal({ action: null, isOpen: false })}
			/>

			{/* --------------------- Schedule post modal -------------------- */}
			<SchedulePostModal
				open={openSchedulePost}
				setOpen={setOpenSchedulePost}
				handleCancel={() => setOpenSchedulePost(false)}
				handleProceed={(values) => handleScheduleProceed(values)}
				isProcessing={isLoading}
				source='uploadsImport'
			/>

			{/* --------------------- Schedule modal -------------------- */}
			<SchedulerModal
				isOpen={openScheduleModal}
				setIsOpen={setOpenScheduleModal}
				communitySelection={communitySelection}
				communityGroupMaps={communityGroupMaps}
				checkedParents={initialData}
				schedulerList={schedulerList}
				onResponse={resetAllState}
				onCloseModal={resetAllState}
				onUpdate={() => {
					fetchSchedulesList();
				}}
				onResetCommunityList={() => {
					setCommunityGroupMaps([]);
				}}
				importSource='direct_import'
				parameterValues={parameterValues}
				authValues={authorisationValues}
				selectedSource={urlType}
				initialMapping={fieldMapping}
				initialUrlValue={fieldValue}
				onSetSchedulerId={setSchedulerId}
			/>

			{/* --------------------- Import and schedule -------------------- */}
			<GenericModal
				isOpen={openImportAndSchedule}
				config={{
					...modalConfigs.importAndSchedule,
					message: (
						<>
							<p className='fw-medium'>{modalConfigs.importAndSchedule.message}</p>
							<div className='col-12'>
								<Alert className='mt-2 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
									This scheduler is set to run daily at {SCHEDULE_DAILY_RUN_TIME}{' '}
									{getCurrentTimeZoneOption()?.label ?? ''} and will be saved as
									auto publish.
								</Alert>
							</div>
						</>
					),
				}}
				items={{
					id: '',
				}}
				isLoading={isLoading}
				onClose={() => setOpenImportAndSchedule(false)}
				// only import
				onApiCall={() => {
					onlyImportRssUrlAPI({
						task_id: currentTaskDetails?.taskId ?? '',
						community_group_mapping: communitySelection.communityGroupMapping,
						...(parameterValues?.is_query_available && {
							query_params: parameterValues?.query_params,
						}),
						...(authorisationValues?.is_authorisation_available && {
							authorization:
								authorisationValues?.authorization?.type === 'bearer'
									? {
											type: authorisationValues?.authorization?.type,
											token: authorisationValues?.authorization?.token,
										}
									: {
											type: authorisationValues?.authorization?.type,
											username: authorisationValues?.authorization?.username,
											password: authorisationValues?.authorization?.password,
										},
						}),
						...(fieldMapping && { field_mapping: fieldMapping }),
						source: urlType,
					})
						.then((res) => {
							if (res) {
								setOpenImportAndSchedule(false);
								router.push(`/${subMenus.activity}?view=grid&status=processing`);
								showNotification(
									'Videos are being imported',
									`Your videos are being imported from your ${urlType.toUpperCase()}`,
								);
							}
						})
						.catch((err) => {
							console.log('err', err);
						});
				}}
				// import and scgedule post
				onProceed={async () => {
					const frequency = {
						frequency_type: 'daily',
						time_to_run: SCHEDULE_DAILY_RUN_TIME,
						time_zone: getCurrentTimeZoneOption()?.label ?? '',
					};
					const posting = {
						posting_type: 'auto_publish',
					};

					const apiSource = getUploadSource(urlType);

					const payload = {
						brand_id: brand?.brand_id,
						status: 'active',
						community_group_mapping: communitySelection.communityGroupMapping,
						frequency,
						posting,
						source: apiSource,
						import_config: {
							direct_import: {
								url: fieldValue,
								orientation: 'both',
								...(authorisationValues?.is_authorisation_available && {
									authorization:
										authorisationValues?.authorization?.type === 'bearer'
											? {
													type: authorisationValues?.authorization?.type,
													token: authorisationValues?.authorization
														?.token,
												}
											: {
													type: authorisationValues?.authorization?.type,
													username:
														authorisationValues?.authorization
															?.username,
													password:
														authorisationValues?.authorization
															?.password,
												},
								}),
								is_query_available: parameterValues?.is_query_available,
								...(fieldMapping && { field_mapping: fieldMapping }),
								is_authorization_available:
									authorisationValues?.is_authorisation_available,
								is_field_mapping_available: true,
								...(parameterValues?.is_query_available && {
									query_params: parameterValues?.query_params,
								}),
							},
						},
					};

					setIsLoading(true);

					try {
						const importRes = await onlyImportRssUrlAPI({
							task_id: currentTaskDetails?.taskId ?? '',
							community_group_mapping: communitySelection.communityGroupMapping,
							...(parameterValues?.is_query_available && {
								query_params: parameterValues?.query_params,
							}),
							...(authorisationValues?.is_authorisation_available && {
								authorization:
									authorisationValues?.authorization?.type === 'bearer'
										? {
												type: authorisationValues?.authorization?.type,
												token: authorisationValues?.authorization?.token,
											}
										: {
												type: authorisationValues?.authorization?.type,
												username:
													authorisationValues?.authorization?.username,
												password:
													authorisationValues?.authorization?.password,
											},
							}),
							...(fieldMapping && { field_mapping: fieldMapping }),
							source: urlType,
						});

						if (!importRes) throw new Error('Import failed');

						const scheduleRes = await postSchedulerAPI(payload);

						if (scheduleRes.code === 201 || scheduleRes.code === 200) {
							showNotification(
								<>
									<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
									{schedulerMessages.rssFeed.schedulePost.success}
								</>,
								schedulerMessages.rssFeed.schedulePost.description,
							);
							communitySelection.resetSelection();
							router.push(`/${subMenus.activity}?view=grid&status=processing`);
						} else {
							showNotification(schedulerMessages.rssFeed.schedulePost.failed, '');
						}
					} catch (err) {
						showNotification(schedulerMessages.rssFeed.schedulePost.failed, '');
					} finally {
						setIsLoading(false);
						setLinkInputValue(null);
					}
				}}
			/>

			<CardBody isScrollable>
				<div className='row'>
					<div className='col-sm-12 col-lg-8 col-xl-8 m-auto'>
						{/* --------------------- RSS / URL Upload Section --------------------- */}
						<div className='row'>
							{/*  Feed Type Selector  */}
							<div className='col-auto'>
								<CustomSelect
									options={[
										{ label: 'RSS/MRSS', value: 'rss' },
										{ label: 'XML', value: 'xml' },
										{ label: 'JSON', value: 'json' },
									]}
									placeholder='Select type'
									value={urlType ?? ''}
									onChange={(val) => {
										setUrlType(val as 'xml' | 'json' | 'rss');
										setFieldValue('');
										setFileError('');
										setFieldError('');
										setFieldMapping({});
										setUrlIsExist(false);
										setLinkInputValue(null);
										setParameterValues(initialQueryParamsValues);
										setAuthorisationValues(initialAuthorisationValues);
										setHasAuthorisationError(false);
										setHasQueryParamError(false);
									}}
									showSelected
									inputStyle={{ minWidth: '150px' }}
									defaultValue='rss'
									disabled={
										localFileCount > 0 ||
										(cloudFileCount > 0 && currentTaskDetails?.source !== 'rss')
									}
								/>
							</div>
							{/*  URL Video Upload  */}
							<div className='col'>
								<InputGroup>
									<InputGroupText>
										<Icon
											className='text-gray-600 fs-3'
											icon='Link'
											forceFamily='material'
										/>
									</InputGroupText>
									<Close
										className={classNames(
											'text-gray-600 position-absolute w-16px h-16px cursor-pointer z-6 end-0 margin-top-19 translate-middle-y me-1',
											{
												'd-none': !fieldValue || urlIsExist || urlLoading,
											},
										)}
										onClick={handleOnClear}
									/>
									<div className='position-absolute end-0 z-6 translate-middle-y me-1 margin-top-19'>
										<Spinner
											isSmall
											color='primary'
											className={urlLoading ? 'd-block' : 'd-none'}
										/>
									</div>
									<Icon
										icon='CheckCircle'
										className={classNames(
											'position-absolute z-6 end-0 margin-top-19 translate-middle-y me-1 fs-18px',
											{
												'd-none': !urlIsExist || fieldError,
											},
										)}
										size='lg'
										color='success'
									/>
									<Input
										className='fw-medium pe-5'
										id='video-url'
										placeholder='Drop a video URL'
										aria-label='video-url'
										ariaDescribedby='video-url'
										type='search'
										onChange={handleOnChange}
										isTouched={fieldValue !== ''}
										value={fieldValue}
										invalidFeedback={fieldError}
										isValid={fieldError === '' && fieldValue !== ''}
										disabled={
											localFileCount > 0 ||
											(cloudFileCount > 0 &&
												currentTaskDetails?.source !== 'rss')
										}
									/>
								</InputGroup>
							</div>
						</div>

						<p className='text-gray-600 small mt-2'>
							We support RSS feed, XML, and JSON URL.
						</p>

						{/* JSON and XML Field Mapping */}
						{urlType !== 'rss' && urlIsExist && fieldValue && (
							<div className='row '>
								<div className='col-12 mb-4'>
									<FieldValidation
										urlIsExist={urlIsExist}
										urlType={urlType}
										fieldValue={fieldValue}
										onMappingChange={setFieldMapping}
										onLoadingChange={setFieldValidationLoading}
										onError={(error) => setFieldError(error)}
										onRequiredFieldError={(error) =>
											setRequiredFieldError(error)
										}
										authorisationValues={authorisationValues}
									/>
								</div>
							</div>
						)}

						{/* JSON and XML Format Modal and Info */}
						{urlType !== 'rss' && !fieldValue && (
							<div className='row'>
								<div className='col-12 mb-4'>
									<FormatModal />
								</div>
							</div>
						)}

						<div className='row'>
							{/* Authorisation section */}
							{urlType !== 'rss' && (
								<div className='col-6'>
									<Authorisation
										urlIsExist={urlIsExist}
										initialSetValues={authorisationValues}
										onChange={(values: any) => {
											setAuthorisationValues(values);
											if (fieldValue && flexibleUrlRegex.test(fieldValue)) {
												checkAndUploadUrl(fieldValue, values);
											}
										}}
										onError={(hasError) => setHasAuthorisationError(hasError)}
									/>
								</div>
							)}
							{/* QueryParameter section */}
							<div
								className={classNames({
									'col-6': urlType !== 'rss',
								})}>
								<QueryParameter
									urlIsExist={urlIsExist}
									initialSetValues={formatInitialValues(parameterValues)}
									onChange={(values: any) => setParameterValues(values)}
									onError={(hasError) => setHasQueryParamError(hasError)}
									isDisable={
										localFileCount > 0 ||
										(cloudFileCount > 0 && currentTaskDetails?.source !== 'rss')
									}
								/>
							</div>
						</div>

						<div
							className={`d-flex align-items-center text-center text-gray-600 fs-14px ${styles.centerTextWithLines}`}>
							or add your own media
						</div>

						{/* --------------------- Drag and drop file uploader -------------------- */}
						<div
							className={classNames(
								'react-file-uploader-dashed',
								styles.reactDnDFiles,
							)}
							style={{
								opacity: isUploaderDisabled || linkInputValue ? 0.5 : 1,
								pointerEvents: linkInputValue ? 'none' : 'auto',
							}}>
							<div
								className={
									!hasPermission('import', ['create', 'edit'])
										? 'is-disable-item position-relative'
										: 'position-relative'
								}
								ref={uploaderContainerRef}>
								{/* File uplaod input */}
								<FileUploader
									multiple
									// onTypeError={setFileError}
									// onSizeError={setFileError}
									handleChange={handleChange}
									name='file'
									types={AllowedVideoFileFormats.map((format) =>
										format.extension.replace('.', ''),
									)}
									// maxSize={maxFileSize}
									disabled={shouldDisableUploader('local')}>
									<div className='text-gray-500 mb-5'>
										<Icon icon='CloudUpload' size='3x' />
									</div>
								</FileUploader>
								<div className={classNames('position-absolute', styles.chooseBtn)}>
									<div className='d-flex align-items-center justify-content-center gap-3'>
										<span className='text-gray-800 fw-medium'>
											Drag and drop file
										</span>
										<span className='text-gray-600'>or</span>
										<Dropdown>
											<DropdownToggle hasIcon={false}>
												<Button icon='Upload' color='primary' isLight>
													Choose files
												</Button>
											</DropdownToggle>
											<DropdownMenu className={styles.dropdownItem}>
												{/* Upload from your local */}
												<DropdownItem
													onClick={() =>
														uploaderContainerRef &&
														// @ts-ignore
														uploaderContainerRef?.current?.childNodes[0]?.click(
															(e: any) => e.stopPropagation(),
														)
													}
													aria-disabled={shouldDisableUploader('local')}>
													<span>
														<Icon icon='Laptop' />
														Your Computer
													</span>
												</DropdownItem>
												<GoogleFilePicker
													options={{ multiSelect: true }}
													selectFiles={handleGoogleFileSelect}>
													<DropdownItem
														aria-disabled={shouldDisableUploader(
															'gdrive',
														)}>
														<span>
															<Icon icon='CustomGoogleDrive' />
															Google Drive
														</span>
													</DropdownItem>
												</GoogleFilePicker>

												{/* Upload from dropbox */}
												<DropdownItem
													onClick={openDropboxChooser}
													aria-disabled={shouldDisableUploader(
														'dropbox',
													)}>
													<span>
														<Icon icon='CustomDropbox' />
														Dropbox
													</span>
												</DropdownItem>

												{/* Upload from S3 bucket */}
												<DropdownItem
													onClick={() => checkS3Connected()}
													aria-disabled={shouldDisableUploader('s3')}>
													<span>
														<Icon icon='CustomS3Bucket' />
														S3 Bucket
													</span>
												</DropdownItem>
											</DropdownMenu>
										</Dropdown>
									</div>
								</div>
							</div>
						</div>

						{/* validation support massage */}
						<div className='row mt-3'>
							<div
								className='col-12 text-gray-600'
								style={{ opacity: isUploaderDisabled ? 0.5 : 1 }}>
								<small className='text-gray-600'>
									Supported:
									<Tooltips
										title={types
											.toString()
											.replaceAll(',', ', ')
											.replaceAll('.', '')}
										placement='top'
										className='mb-3'>
										<span className='text-primary'>
											{' '}
											multiple file formats{' '}
										</span>
									</Tooltips>
									up to {maxFileSize} GB, 300 seconds max, with a 9:16 aspect
									ratio
								</small>
							</div>

							<div className='col-12'>
								<small className='text-danger'>{fileError}</small>
							</div>
						</div>

						{/* --------------------- Uploaded File's list -------------------- */}
						{(localFileCount > 0 ||
							(cloudFileCount > 0 && currentTaskDetails?.source !== 'rss')) && (
							<div className='col-12'>
								<div className='row g-4'>
									<div className='col-12 text-primary'>
										{totalFilesCount > 0 && localFileCount > 0 && (
											<UploadStatusTracker
												pendingFileCount={pendingFileCount}
												totalFileCount={totalFilesCount}
											/>
										)}

										{totalCloudFilesCount > 0 &&
											cloudFileCount > 0 &&
											currentTaskDetails?.source !== 'rss' && (
												<UploadStatusTracker
													pendingFileCount={uploadedCloudFileCount}
													totalFileCount={totalCloudFilesCount}
												/>
											)}
									</div>

									<div className='col-12'>
										<ul className='list-unstyled'>
											{/* LOCAL FILES */}

											{localFileCount > 0 &&
												localFilesCurrentPageData.map((item, index) => {
													const { timeStampName, file } = item;
													const fileStatus = getFileStatus(timeStampName);
													const errorMessage =
														getFileErrorMessage(timeStampName);
													const progressCount =
														getFilePercentage(timeStampName);
													const isFailed = fileStatus === 'error';

													return (
														<UploadItem
															// eslint-disable-next-line react/no-array-index-key
															key={`${timeStampName}_${index}`}
															fileName={file?.name}
															fileSize={file?.size}
															errorMessage={errorMessage}
															progressCount={progressCount}
															isFailed={isFailed}
															onRemove={() => {
																handleFileRemove(index);
																communitySelection.resetSelection();
															}}
														/>
													);
												})}

											{localFileCount > 10 && (
												<PaginationButtons
													data={localFileCount}
													label='items'
													setCurrentPage={(page: number) =>
														setPaginationConfig((prev) => ({
															...prev,
															pageNo: page,
														}))
													}
													currentPage={paginationConfig.pageNo}
													perPage={paginationConfig.limit}
													setPerPage={(limit: number) =>
														setPaginationConfig({
															limit,
															pageNo: 0,
														})
													}
												/>
											)}

											{/* CLOUDS FILES */}
											{cloudFileCount > 0 &&
												currentTaskDetails?.source !== 'rss' &&
												cloudCurrentPageData.map(
													(item: any, index: number) => {
														const isFailed = item.error;
														return (
															<UploadItem
																// eslint-disable-next-line react/no-array-index-key
																key={`${item?.id}_${index}`}
																fileName={item?.name}
																fileSize={item?.size}
																errorMessage={item?.error}
																progressCount={item?.percentage}
																isFailed={isFailed}
																isDisabled={
																	itemToRemove?.fileId ===
																	item?.id
																}
																onRemove={() =>
																	handleRemoveItem(
																		currentTaskDetails?.taskId ??
																			'',
																		item?.id,
																	)
																}
															/>
														);
													},
												)}

											{cloudFileCount > 10 && (
												<PaginationButtons
													data={cloudFileCount}
													label='items'
													setCurrentPage={(page: number) =>
														setPaginationConfig((prev) => ({
															...prev,
															pageNo: page,
														}))
													}
													currentPage={paginationConfig.pageNo}
													perPage={paginationConfig.limit}
													setPerPage={(limit: number) =>
														setPaginationConfig({
															limit,
															pageNo: 0,
														})
													}
												/>
											)}
										</ul>
									</div>
								</div>
							</div>
						)}

						{/* --------------------- Video configure section -------------------- */}
						<div
							className='row mt-4'
							style={{
								opacity: linkInputValue ? 0.5 : 1,
								pointerEvents: linkInputValue ? 'none' : 'auto',
							}}>
							<div className='col-12'>
								<VideoConfigureOptions
									videoConfigOptions={videoConfigOptions}
									onChangeOption={setVideoConfigOptins}
									// showCaptionStyle={
									// 	brandInfo?.show_clipit_captions &&
									// 	videoConfigOptions?.caption
									// }
									showCaptionStyle
									kind='upload'
								/>
							</div>
						</div>
					</div>
				</div>
			</CardBody>

			{/* ----------------- Footer actions (community and group selection) ---------------- */}
			<CardFooter className='border-top gap-3 align-items-start'>
				<ImportActionsFooter
					onSchedule={() => {
						if (linkInputValue || !enableImportButton) {
							setOpenScheduleModal(true);
						} else {
							setOpenSchedulePost(true);
						}
					}}
					onImport={() => {
						if (linkInputValue) {
							setOpenImportAndSchedule(true);
						} else if (fileStatuses?.length > 0) {
							handleImportLocalFiles();
						} else {
							handleImportCloudFiles();
						}
					}}
					isScheduleDisabled={isScheduleDisabled}
					isImportDisabled={isImportDisabled}
					isImportLoading={isImporting}
					scheduleButtonText={scheduleButtonText}
					communitySelection={communitySelection}
					communityId={communityId}
					groupId={groupId}
				/>
			</CardFooter>
		</>
	);
};

export default MultipleFilesUpload;
