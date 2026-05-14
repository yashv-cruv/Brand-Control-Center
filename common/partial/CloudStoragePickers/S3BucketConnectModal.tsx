import React, { useCallback, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import { importVideosAPI } from '@lib/api/bulkuploads';
import { importVideosAPI as importVideo } from '@lib/api/clipit';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { dashboardPagesMenu } from '../../../menu';

interface IS3BucketConnectModalProps {
	kind?: 'clipIt';
	videoConfigOptions?: any;
	metadata: any;
	storagePath: string;
	action: 'connect_s3_storage' | 'fetch_data_from_s3' | null;
	isOpen: boolean;
	setIsOpen: (arg: boolean) => void;
}

const S3BucketConnectModal = ({
	kind,
	videoConfigOptions,
	metadata,
	storagePath,
	action,
	isOpen,
	setIsOpen,
}: IS3BucketConnectModalProps) => {
	const router = useBrandRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);

	const getHeaderContent = useCallback(() => {
		switch (action) {
			case 'connect_s3_storage':
				return 'Connect S3 Storage';
			case 'fetch_data_from_s3':
				return 'Fetch Videos From S3';
			default:
				return '';
		}
	}, [action]);

	const getBodyContent = useCallback(() => {
		switch (action) {
			case 'connect_s3_storage':
				return 'Ensure you have the necessary permissions to connect and configure your Amazon S3 storage.';
			case 'fetch_data_from_s3':
				return `We will fetch videos from the following S3 path: ${storagePath}. You can review the uploaded videos in the Activity Dashboard.`;
			default:
				return '';
		}
	}, [action, storagePath]);

	const getActionButtonText = useCallback(() => {
		switch (action) {
			case 'connect_s3_storage':
				return 'Connect';
			case 'fetch_data_from_s3':
				return 'Confirm';
			default:
				return '';
		}
	}, [action]);

	const handleConfirm = () => {
		const fetchVideos = (importFunc: Function, config: any) => {
			setIsSubmitting(true);
			importFunc(config)
				.then((res: any) => {
					if (res.code === 201) {
						showNotification(
							'Videos fetched successfully!',
							'Your videos are being imported from your uploads.',
						);
						setIsOpen(false);
					}
				})
				.finally(() => setIsSubmitting(false));
		};

		if (action === 'connect_s3_storage') {
			setIsSubmitting(true);
			router.push(
				`${dashboardPagesMenu.settings.subMenu.dataSources.path}?type=s3-storage&tab=${
					kind === 'clipIt' ? 'clip_it' : 'uploads'
				}`,
			);
		} else if (action === 'fetch_data_from_s3') {
			const config = {
				selectedCommunityId: metadata.communityId,
				selectedLoopId: metadata.loopId,
				source: 's3',
			};
			if (kind === 'clipIt') {
				fetchVideos(importVideo, { ...config, settings: videoConfigOptions });
				router.replace(dashboardPagesMenu.curate.subMenu.importVideo.path);
			} else {
				fetchVideos(importVideosAPI, config);
				router.replace(dashboardPagesMenu.curate.subMenu.importVideo.path);
			}
		}
	};

	return (
		<Modal
			isOpen={isOpen}
			setIsOpen={() => setIsOpen(false)}
			titleId='connect-storage'
			isStaticBackdrop={isSubmitting}
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={() => (isSubmitting ? null : setIsOpen(false))}>
				<ModalTitle id='connect-storage' className='fw-semibold'>
					{getHeaderContent()}
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12'>
						<p className='text-black'>{getBodyContent()}</p>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					color='primary'
					isLink
					isDisable={isSubmitting}
					onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button color='primary' isDisable={isSubmitting} onClick={handleConfirm}>
					{isSubmitting && <Spinner isSmall inButton />}
					{getActionButtonText()}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default S3BucketConnectModal;
