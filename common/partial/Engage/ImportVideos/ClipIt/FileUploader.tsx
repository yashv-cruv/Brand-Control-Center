import { FC, useState, useEffect, useCallback, useRef } from 'react';
import classNames from 'classnames';
import { FileUploader } from 'react-drag-drop-files';
import Link from 'next/link';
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
import S3BucketConnectModal from '@common/partial/CloudStoragePickers/S3BucketConnectModal';
import VideoConfigureOptions from '@common/partial/EngageEngine/ImportVideos/ClipIt/VideoConfigureOptions';
import UrlVideoUpload from '@common/partial/EngageEngine/ImportVideos/ClipIt/UrlVideoUpload';
import UploadedVideoPreview from '@common/partial/EngageEngine/ImportVideos/ClipIt/UploadedVideoPreview';
import {
	loadDropboxApi,
	openDropboxChooser,
} from '@common/partial/CloudStoragePickers/dropboxPicker';
import { getMediaDurationFromFile } from '@common/function/getMediaDuration';
import {
	isUploaderActive,
	UploadItem,
	useFileUploadStyles,
} from '@common/partial/FileUploadComponents';
import { hasPermission } from '@common/function/permissionUtils';
import ImportActionsFooter from '@common/partial/ImportActionsFooter';
import SchedulePostModal from '@common/partial/SocialImport/Scheduler/SchedulePostModal';
import { useCommunitySelection } from '@common/partial/CommunityDropdown/useCommunitySelection';
import { useEeClipitStore } from '@providers/stores/EngageEngine/clipitStore';
// import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import {
	deleteUploadedVideoAPI,
	importVideosAPI,
	uploadVideoAPI,
	uploadVideosFromLocalAPI,
} from '@lib/api/clipit';
import { AllowedVideoFileFormats } from '@lib/file-extensions';
import { getDataSourceS3storageAPI } from '@lib/api/v2/brand';
import {
	GoogleFilePicker,
	getTokenFromSession,
	IDocument,
} from '@common/partial/CloudStoragePickers/Google';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import { subMenus } from '../../../../../menu';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { dashboardPagesMenu } from '../../../../../menu';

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
	duration: number;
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
	error?: string;
};

/* ------------------------------------------------------------------ */
/* Helper Utilities                                                   */
/* ------------------------------------------------------------------ */

// Helper function to check if file extension is allowed
const isAllowedExtension = (fileName: string) => {
	const extension = `.${fileName.split('.').pop()?.toLowerCase()}`;
	return AllowedVideoFileFormats.some((format) => format.extension === extension);
};

// Helper function to check if MIME type is allowed
const isAllowedMimeType = (mimeType: string) => {
	return AllowedVideoFileFormats.some((format) => format.mimeType === mimeType);
};

// Helper function to validate both extension and MIME type
const isValidVideoFile = (file: any) => {
	return isAllowedExtension(file.name) && isAllowedMimeType(file.type);
};

/**
 * Transform files:
 * - Generate timestamp-based name
 * - Extract video duration
 */
const transformFilesArray = async (filesArray: any[]) => {
	const transformedFilesArray = await Promise.all(
		filesArray.map(async (item: any) => {
			const timeStampName = `${item?.name
				.split('.')
				.slice(0, -1)
				.join('.')
				.replace(/\s+/g, '')}_${Date.now()}.${item?.name.split('.').pop()}`;

			let duration: any = null;
			try {
				duration = await getMediaDurationFromFile(item);
			} catch (error) {
				console.error('Error fetching media duration:', error);
			}

			return {
				timeStampName,
				file: item,
				duration: Math.round(duration),
			};
		}),
	);

	return transformedFilesArray;
};

/**
 * Multiple Files Upload
 * ------------------------------------------------------------------
 * Multiple Files Upload Sections:
 * - S3 bucket connect modal
 * - Schedule post modal
 * - Video upload from URL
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
	const styles = useFileUploadStyles();
	const router = useBrandRouter();

	/* ------------------------------------------------------------------ */
	/* ClipIt Store                                                       */
	/* ------------------------------------------------------------------ */
	const {
		cloudUploadeFiles,
		currentTaskDetails,
		videoPreviewURL,
		setCloudUploadedFiles,
		setCurrentTaskDetails,
		resetCurrentTaskDetails,
		setVideoPreviewURL,
	} = useEeClipitStore();
	const { setSelectedCommunityIds, setSelectedLoopIds } = useEeUploadStore();

	// const { brandInfo } = useOptionsStore();
	/* ------------------------------------------------------------------ */
	/* Community & Group selection hook                                   */
	/* ------------------------------------------------------------------ */
	const communitySelection = useCommunitySelection({
		initialSourceId: '',
		limit: 10,
		sourecePlatform: 'DS',
	});

	/* ------------------------------------------------------------------ */
	/* Local State                                                        */
	/* ------------------------------------------------------------------ */
	const [fileStatuses, setFileStatuses] = useState<TFileStatus[]>([]);
	const [cancelTokenSources, setCancelTokenSources] = useState<{ [key: string]: any }>({});
	const [itemToRemove, setItemToRemove] = useState({ fileId: '', status: '' });
	const [isImporting, setIsImporting] = useState(false);
	const [fileError, setFileError] = useState('');
	const [openSchedulePost, setOpenSchedulePost] = useState(false);
	const [linkInputValue, setLinkInputValue] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(false);

	/* ------------------------------------------------------------------ */
	/* Video Configuration                                                */
	/* ------------------------------------------------------------------ */
	const [videoConfigOptions, setVideoConfigOptins] = useState({
		caption: true,
		title: true,
		bg_music: true,
		smart_crop: true,
		clickbait_thumbnail: true,
		description: true,
		ai_image: true,
		gif: true,
		transition: true,
		custom_caption_style: null,
		// merge_clip: true,
	});

	const uploaderContainerRef = useRef(null);
	const localFileCount = uploadedFiles?.length;
	const cloudFileCount = cloudUploadeFiles?.length;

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

	const handleFileUpload = (item: TFileObject, source: 'local' | 'url') => {
		uploadVideosFromLocalAPI(
			item.file,
			item.duration,
			source,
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
		const filesArray = Array.of(newFiles);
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

		const transformedFilesArray = await transformFilesArray(filesArray);

		const newFileStatuses: any = transformedFilesArray.map((fileObj) => ({
			name: fileObj.timeStampName,
			status: 'uploading',
			percentage: 0,
		}));

		setFileStatuses(newFileStatuses);
		onFileAdd(transformedFilesArray);

		transformedFilesArray.forEach(async (fileObj) => {
			const { file, timeStampName, duration } = fileObj;
			// 1. Check file size - Max file size up to 2 GB
			if (file?.size >= maxFileSize * 1024 * 1024 * 1024) {
				updateFileStatus(timeStampName, 'error', 0, 'File size too big');
				return;
			}

			// 2. Check file extension and MIME type
			if (!isValidVideoFile(file)) {
				updateFileStatus(timeStampName, 'error', 0, 'Unsupported file type');
				return;
			}

			// 3. Check duration limit
			if (duration > 3600) {
				updateFileStatus(timeStampName, 'error', 0, 'Duration limit exceeded');
				return;
			}

			const previewURL = URL.createObjectURL(file);
			setVideoPreviewURL(previewURL);

			await handleFileUpload(fileObj, 'local');
		});
		if (onRemoveFile) onRemoveFile(true);
	};

	/* ------------------------------------------------------------------ */
	/* File Remove                                                        */
	/* ------------------------------------------------------------------ */
	const handleFileRemove = (index: number) => {
		const updatedFiles = uploadedFiles.filter((_, i) => i !== index);
		const removedFile = uploadedFiles[index];
		setFileStatuses((prevStatuses) =>
			prevStatuses.filter((status) => status.name !== removedFile.timeStampName),
		);
		onFileAdd(updatedFiles);
		setVideoPreviewURL(null);

		if (cancelTokenSources[removedFile.timeStampName]) {
			cancelTokenSources[removedFile.timeStampName].cancel('Upload canceled by user');
		}
		if (onRemoveFile) onRemoveFile(true);
	};

	const getFileDetails = (fileName: string) => {
		const fileStatus = fileStatuses.find((status) => status.name === fileName);
		return {
			status: fileStatus ? fileStatus.status : 'success',
			percentage: fileStatus ? fileStatus.percentage : 0,
			// @ts-ignore
			error: fileStatus ? fileStatus.error : '',
		};
	};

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
						setVideoPreviewURL(null);
					}
				}
			})
			.catch((error) => {
				console.log('ERROR IN UPLOADED VIDEO API::', error);
			})
			.finally(() => setItemToRemove({ fileId: '', status: '' }));
	};

	/* ------------------------------------------------------------------ */
	/* IMPORT VIDEOS FROM LOCAL | URL                                     */
	/* ------------------------------------------------------------------ */
	const handleImportVideos = (source: 'url' | 'local') => {
		setIsImporting(true);

		// Determine the files based on the source
		const files =
			source === 'url'
				? [linkInputValue]
				: fileStatuses.filter((item) => item.status === 'success');

		uploadVideoAPI({
			files,
			source,
		})
			.then((data) => {
				if (data.code === 202) {
					importVideosAPI({
						// selectedCommunityId: communitySelection.selectedCommunityIds ?? [],
						// selectedLoopId: communitySelection.selectedGroupIds ?? [],
						community_group_mapping: communitySelection.communityGroupMapping,
						source,
						taskId: data.data.task_id,
						settings: videoConfigOptions,
					})
						.then((res: any) => {
							if (res.code === 201) {
								router.push(
									`${dashboardPagesMenu.curate.subMenu.activity.path}?view=grid&status=processing`,
								);

								// Reset community and group selection after successful import
								setSelectedCommunityIds([]);
								setSelectedLoopIds([]);

								if (source === 'url') {
									showNotification(
										'URL submitted successfully!',
										<>
											Your clips are being created. View progress{' '}
											<Link
												href={
													dashboardPagesMenu.curate.subMenu.dlClipIt.path
												}
												className='text-white'>
												here
											</Link>
										</>,
									);
									setLinkInputValue(null);
								} else {
									showNotification(
										'Videos uploaded successfully!',
										<>
											Your clips are being created. View progress{' '}
											<Link
												href={
													dashboardPagesMenu.curate.subMenu.dlClipIt.path
												}
												className='text-white'>
												here
											</Link>
										</>,
									);
									setFileStatuses([]);
									onFileAdd([]);
								}

								setVideoPreviewURL(null);
								resetCurrentTaskDetails();
							}
						})
						.catch((error) => {
							console.error('IMPORT VIDEOS ERROR::', error);
							setIsImporting(false);
						})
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
		const uploadSource = cloudUploadeFiles[0].source;
		setIsImporting(true);
		importVideosAPI({
			// selectedCommunityId: communitySelection.selectedCommunityIds ?? [],
			// selectedLoopId: communitySelection.selectedGroupIds ?? [],
			community_group_mapping: communitySelection.communityGroupMapping,
			source: uploadSource,
			taskId: currentTaskDetails?.taskId,
			settings: videoConfigOptions,
		})
			.then((res: any) => {
				if (res.code === 201) {
					router.push(
						`${dashboardPagesMenu.curate.subMenu.activity.path}?view=grid&status=processing`,
					);
					// Reset community and group selection after successful import
					setSelectedCommunityIds([]);
					setSelectedLoopIds([]);
					showNotification(
						'Videos fetched successfully!',
						'Your clips are being created.',
					);
					setVideoPreviewURL(null);
					setCloudUploadedFiles([]);
					resetCurrentTaskDetails();
				}
			})
			.catch(() => showNotification('Error Occurred', 'Please try again later.'))
			.finally(() => setIsImporting(false));
	};

	// GOOGLE DRIVE
	const handleGoogleFileSelect = async (docs: IDocument[]) => {
		if (!docs) {
			console.log('No google docs found');
			return;
		}

		const parsedDocsData = docs.map((doc) => ({
			id: doc.id,
			name: doc.name,
			url: doc.url,
			duration: doc.duration,
			size: doc.sizeBytes,
			mimetype: doc.mimeType,
			// error: 'string',
		}));

		// Validate file size
		const oversizedFiles = parsedDocsData.filter(
			(file: { size: number }) => file.size >= maxFileSize * 1024 * 1024 * 1024,
		);

		if (oversizedFiles.length > 0) {
			showNotification(
				'File size is too big!',
				`Please upload a file under ${maxFileSize}GB`,
			);
			return;
		}

		// Validate file type
		const invalidFiles = parsedDocsData.filter(
			(file: { name: string; mimetype: string }) =>
				!isAllowedExtension(file.name) || !isAllowedMimeType(file.mimetype),
		);

		if (invalidFiles.length > 0) {
			showNotification(
				'Unsupported file format!',
				`Please upload only ${AllowedVideoFileFormats.map((f) => f.extension).join(
					', ',
				)} files`,
			);
			return;
		}

		setVideoPreviewURL(parsedDocsData[0]?.url ?? null);
		try {
			const response = await uploadVideoAPI({
				files: parsedDocsData,
				source: 'gdrive',
				...(getTokenFromSession() && {
					accessToken: getTokenFromSession(),
				}),
				taskId: currentTaskDetails?.taskId,
			});

			setCurrentTaskDetails(response.data.task_id, 'gdrive');
			updateUploadedList();
		} catch (error) {
			console.error('Error uploading video:', error);
		}
	};

	useEffect(() => {
		// DROPBOX
		if (!document.getElementById('dropboxjs')) {
			loadDropboxApi();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	/* ------------------------------------------------------------------ */
	/* DROPBOX                                                            */
	/* ------------------------------------------------------------------ */
	const handleDropboxPicker = () => {
		openDropboxChooser({
			currentTaskId: currentTaskDetails,
			setCurrentTaskDetails,
			setVideoPreviewURL,
			updateUploadedList,
			uploadVideoAPI,
			validateFile: (file: any) => {
				// Size validation
				if (file.bytes >= maxFileSize * 1024 * 1024 * 1024) {
					showNotification(
						'File size is too big!',
						`Please upload a file under ${maxFileSize}GB`,
					);
					return false;
				}

				// Extension validation
				if (!isAllowedExtension(file.name)) {
					showNotification(
						'Unsupported file format!',
						`Please upload only ${AllowedVideoFileFormats.map((f) => f.extension).join(
							', ',
						)} files`,
					);
					return false;
				}

				return true;
			},
		});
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
		linkInputValue ||
		(cloudUploadeFiles.length > 0 && !noPendingCloudFiles && hasCompletedCloudFiles);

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
			({ type, path }: { type: number; path: string }) => type === 2 && path,
		);
		setS3UploadPath(isStorageConnected?.path);
		if (isStorageConnected) {
			setConnectS3Modal({ isOpen: true, action: 'fetch_data_from_s3' });
		} else {
			setConnectS3Modal({ isOpen: true, action: 'connect_s3_storage' });
		}
	};

	/* --------------------------------------------------------------------------- */
	/* Update the upload progress percentage for files being uploaded to the cloud */
	/* --------------------------------------------------------------------------- */
	useEffect(() => {
		// Check if there are any files with the 'pending' upload status
		const hasPendingUploads = cloudUploadeFiles.some((file: any) => file.status === 'pending');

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

	useEffect(() => {
		const previewUrl: string =
			cloudUploadeFiles.find(
				(item: any) => item.status === 'pending' || item.status === 'completed',
			)?.url ?? '';

		setVideoPreviewURL(previewUrl);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cloudUploadeFiles]);

	const hasOneFileUploaded = localFileCount > 0 || cloudFileCount > 0;

	/* ------------------------------------------------------------------ */
	/* GET YOUTUBE VIDEOID FROM URL                                       */
	/* ------------------------------------------------------------------ */
	const extractYouTubeVideoId = (youtubeUrl: string) => {
		const urlObj = new URL(youtubeUrl);
		if (urlObj.hostname === 'youtu.be') {
			return urlObj.pathname.slice(1);
		}
		if (urlObj.hostname.includes('youtube.com') && urlObj.searchParams.has('v')) {
			return urlObj.searchParams.get('v');
		}
		return null;
	};

	/* ------------------------------------------------------------------ */
	/* GENERATE YOUTUBE EMBED SOURCE URL USING VIDEOID                    */
	/* ------------------------------------------------------------------ */
	useEffect(() => {
		if (
			linkInputValue?.url &&
			(linkInputValue?.url?.includes('youtube.com') ||
				linkInputValue?.url?.includes('youtu.be'))
		) {
			const youtubeEmbedUrl = `${EXTERNAL_LINKS.SOCIAL.YOUTUBE}/embed/${extractYouTubeVideoId(
				linkInputValue?.url,
			)}`;
			setVideoPreviewURL(youtubeEmbedUrl);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [linkInputValue]);

	/* Get Clips & Schedule logic */
	const isImportDisabled =
		isImporting ||
		!enableImportButton ||
		communitySelection.selectedCommunityIds?.length === 0 ||
		!hasPermission('import', ['create', 'edit']);

	/* ------------------------------------------------------------------ */
	/* PREPARE PAYLOAD                                                    */
	/* ------------------------------------------------------------------ */
	// Todo: Add scheduled api logic here based on condition
	const handleScheduleProceed = async (values?: any) => {
		if (!values) return;

		try {
			setIsLoading(true);

			// Build posting payload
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

			// Resolve source
			// eslint-disable-next-line no-nested-ternary
			const source: any = linkInputValue
				? 'url'
				: fileStatuses?.length
					? 'local'
					: uploadSource;

			// 4Upload files (only for url / local)
			let resolvedTaskId: string | undefined;

			// If local → upload first to generate taskId
			if (source === 'local') {
				const files = fileStatuses.filter((item) => item.status === 'success');

				if (!files.length) {
					throw new Error('No uploaded files found');
				}

				const uploadRes = await uploadVideoAPI({ files, source });

				if (uploadRes.code !== 202) {
					throw new Error('Upload failed');
				}

				resolvedTaskId = uploadRes.data.task_id;
			} else if (source === 'url') {
				if (!linkInputValue) {
					throw new Error('URL data missing');
				}

				const uploadRes = await uploadVideoAPI({
					files: [linkInputValue],
					source: 'url',
				});

				if (uploadRes.code !== 202) {
					throw new Error('Upload failed');
				}

				resolvedTaskId = uploadRes.data.task_id;
			} else {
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
				setVideoPreviewURL(null);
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
	/* Render                                                             */
	/* ------------------------------------------------------------------ */
	return (
		<>
			{/* --------------------- S3 bucket connect modal -------------------- */}
			<S3BucketConnectModal
				kind='clipIt'
				videoConfigOptions={videoConfigOptions}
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
				source='clipitImport'
			/>

			<CardBody isScrollable>
				<div className='row'>
					<div className='col-2 col-xxl-3' />
					<div className='col-sm-12 col-lg-8 col-xl-8 col-xxl-6'>
						{/* --------------------- Video upload from URL -------------------- */}
						{!hasOneFileUploaded && (
							<UrlVideoUpload
								getSuccessVideoURL={(item: any) => {
									setLinkInputValue(item);
								}}
								onInputChange={() => setVideoPreviewURL(null)}
							/>
						)}

						{!linkInputValue && !hasOneFileUploaded && (
							<div
								className={`d-flex align-items-center text-center text-gray-600 fs-14px ${styles.centerTextWithLines}`}>
								or add your own media
							</div>
						)}

						{/* --------------------- Drag and drop file uploader -------------------- */}
						{!linkInputValue && !hasOneFileUploaded && (
							<>
								<div
									className={classNames(
										'react-file-uploader-dashed',
										styles.reactDnDFiles,
									)}>
									<div
										className={
											!hasPermission('import', ['create', 'edit'])
												? 'is-disable-item position-relative'
												: 'position-relative'
										}
										ref={uploaderContainerRef}>
										{/* File uplaod input */}
										<FileUploader
											handleChange={handleChange}
											name='file'
											types={AllowedVideoFileFormats.map((format) =>
												format.extension.replace('.', ''),
											)}
											disabled={shouldDisableUploader('local')}>
											<div className='text-gray-500 mb-5'>
												<Icon icon='CloudUpload' size='3x' />
											</div>
										</FileUploader>

										<div
											className={classNames(
												'position-absolute',
												styles.chooseBtn,
											)}>
											<div className='d-flex align-items-center justify-content-center gap-3'>
												<span className='text-gray-800 fw-medium'>
													Drag and drop file
												</span>
												<span className='text-gray-600'>or</span>

												<Dropdown>
													<DropdownToggle hasIcon={false}>
														<Button
															icon='Upload'
															color='primary'
															isLight>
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
															aria-disabled={shouldDisableUploader(
																'local',
															)}>
															<span>
																<Icon icon='Laptop' />
																Your Computer
															</span>
														</DropdownItem>

														<GoogleFilePicker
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
															onClick={handleDropboxPicker}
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
															aria-disabled={shouldDisableUploader(
																's3',
															)}>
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
									<div className='col-12 text-gray-600'>
										<small className='text-gray-600'>
											Supported:
											<Tooltips
												title={AllowedVideoFileFormats.map(
													(item) => item.extension,
												)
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
											up to 2 GB, 60 mins max. To make the most of the
											clipping feature, videos should include transcripts.
										</small>
									</div>
									<div className='col-12'>
										<small className='text-danger'>{fileError}</small>
									</div>
								</div>
							</>
						)}

						{/* --------------------- Uploaded File's list -------------------- */}
						{(localFileCount > 0 || cloudFileCount > 0) && (
							<div className='col-12'>
								<ul className='list-unstyled'>
									{/* LOCAL FILES */}
									{localFileCount > 0 &&
										uploadedFiles.map((item, index) => {
											const { timeStampName, file } = item;
											const { error, percentage, status } = getFileDetails(
												item?.timeStampName,
											);
											const isFailed = status === 'error';

											return (
												<UploadItem
													// eslint-disable-next-line react/no-array-index-key
													key={`${timeStampName}_${index}`}
													fileName={file?.name}
													fileSize={file?.size}
													errorMessage={error}
													progressCount={percentage}
													isFailed={isFailed}
													hasMultiple={false}
													onRemove={() => {
														handleFileRemove(index);
														communitySelection.resetSelection();
													}}
												/>
											);
										})}

									{/* CLOUDS FILES */}
									{cloudFileCount > 0 &&
										cloudUploadeFiles.map((item: any, index: number) => {
											const isFailed = item?.error;
											return (
												<UploadItem
													// eslint-disable-next-line react/no-array-index-key
													key={`${item?.id}_${index}`}
													fileName={item?.name}
													fileSize={item?.size}
													errorMessage={item?.error}
													progressCount={item?.percentage}
													isFailed={isFailed}
													isDisabled={itemToRemove?.fileId === item?.id}
													hasMultiple={false}
													onRemove={() =>
														handleRemoveItem(
															currentTaskDetails?.taskId ?? '',
															item?.id,
														)
													}
												/>
											);
										})}
								</ul>
							</div>
						)}

						{videoPreviewURL && (
							<div className='d-flex align-items-center justify-content-center py-3'>
								<UploadedVideoPreview mediaUrl={videoPreviewURL} />
							</div>
						)}

						{/* --------------------- Video configure section -------------------- */}
						<div className='mt-4'>
							<p className='small text-gray-600'>
								Clipping content without permission may result in copyright issues.
								By proceeding, you confirm this is your original work.
							</p>
						</div>

						<div className='mt-4'>
							<VideoConfigureOptions
								videoConfigOptions={videoConfigOptions}
								onChangeOption={setVideoConfigOptins}
								// showCaptionStyle={
								// 	brandInfo?.show_clipit_captions && videoConfigOptions?.caption
								// }
								showCaptionStyle
							/>
						</div>
					</div>
					<div className='col-2 col-xxl-3' />
				</div>
			</CardBody>

			{/* ----------------- Footer actions (community and group selection) ---------------- */}
			<CardFooter className='border-top gap-3 align-items-start'>
				<ImportActionsFooter
					onSchedule={() => setOpenSchedulePost(true)}
					onImport={() => {
						if (linkInputValue) {
							handleImportVideos('url');
						} else if (fileStatuses?.length > 0) {
							handleImportVideos('local');
						} else {
							handleImportCloudFiles();
						}
					}}
					isImportDisabled={isImportDisabled}
					isScheduleDisabled={isImportDisabled}
					isImportLoading={isImporting}
					importButtonIcon='AutoFixHigh'
					importButtonText='Get clips'
					scheduleButtonIcon='SettingsOutline'
					scheduleButtonText='Publish Settings'
					communitySelection={communitySelection}
					communityId={communityId}
					groupId={groupId}
				/>
			</CardFooter>
		</>
	);
};

export default MultipleFilesUpload;
