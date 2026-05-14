'use client';

import { useCallback, useMemo, useState } from 'react';
import GenericModal from '@components/GenericModal';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { modalConfigs } from '@common/data/modalConfigs';
import showNotification from '@components/extras/showNotification';
import { blockLinksAPI, unblockLinksAPI, unblockDomainAPI } from '@lib/api/manage-links';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import LinkFormDrawer from './LinkFormDrawer';
import { TButtonAction } from './ListContent/LinksTable/types';

interface RenderActionModalProps {
	isModalOpen: boolean;
	modalState: {
		id: string | null;
		action: TButtonAction | null;
		initialData?: Record<string, any>;
	};
	setIsModalOpen: (value: boolean) => void;
	selectedUrls: string[];
	selectedItems?: any[];
	onSuccess?: () => void;
	hasBlockedItem: boolean;
}

const RenderActionModal = ({
	isModalOpen,
	modalState,
	setIsModalOpen,
	selectedUrls,
	selectedItems,
	onSuccess,
	hasBlockedItem,
}: RenderActionModalProps) => {
	const { id, action } = modalState;

	const [isLoading, setIsLoading] = useState(false);
	const [blockOption, setBlockOption] = useState<'selected' | 'all'>('selected');

	// Helper: Determine which links to process based on action and modal state
	// Returns an array of objects: { url: string, is_blocked: boolean, id: string | null }
	const getLinksToProcess = useCallback(
		(currentAction: TButtonAction | null) => {
			const normalize = (link: any) => {
				if (!link) return null;
				if (typeof link === 'string') {
					return { url: link, is_blocked: false, id: null };
				}
				if (typeof link === 'object') {
					return {
						url: link.url ?? link.link ?? '',
						is_blocked:
							typeof link.is_blocked === 'boolean'
								? link.is_blocked
								: !!link.is_blocked,
						id: link.id ?? link._id ?? null,
					};
				}
				return null;
			};

			// If modal provides a specific link (single action), use that with its details when available
			if (
				(currentAction === 'block' ||
					currentAction === 'unblock' ||
					currentAction === 'unblock-domain') &&
				modalState.initialData
			) {
				const single = normalize(modalState.initialData);
				return single ? [single] : [];
			}

			// Prefer selectedItems (which contain original `is_blocked`), otherwise fallback to selectedUrls
			if (Array.isArray(selectedItems) && selectedItems.length > 0) {
				return (selectedItems as any[])
					.map((it) => normalize(it))
					.filter(Boolean) as Array<{
					url: string;
					is_blocked: boolean;
					id: string;
				}>;
			}

			return selectedUrls.map((u) => normalize(u)).filter(Boolean) as Array<{
				url: string;
				is_blocked: boolean;
				id: string | null;
			}>;
		},
		[modalState.initialData, selectedUrls, selectedItems],
	);

	// Helper: Handle API response with notifications
	const handleApiResponse = useCallback(
		(success: boolean, successMsg: string, errorMsg: string) => {
			if (success) {
				showNotification('Success!', successMsg);
				setIsModalOpen(false);
				setTimeout(() => onSuccess?.(), 100);
			} else {
				showNotification('Error', errorMsg);
			}
		},
		[onSuccess, setIsModalOpen],
	);

	// Memoized handler for blocking links
	const handleBlockingSubmit = useCallback(async () => {
		const linksToBlock = getLinksToProcess(action);

		if (!linksToBlock.length) {
			showNotification('Error', 'No links selected');
			return;
		}

		setIsLoading(true);

		try {
			// Send array of objects { url, is_blocked } to the API (without id)
			const response = await blockLinksAPI({
				links: linksToBlock.map(({ url, is_blocked }) => ({ url, is_blocked })),
				is_domain_block: blockOption === 'all',
			});

			handleApiResponse(
				response.code === 200,
				`Selected link(s) blocked and moved to the Global Block List. Please refresh after some time to see the updated list.`,
				response.message || 'Failed to block links',
			);
		} catch (error: any) {
			console.error('Block links error:', error);
			showNotification('Error', error?.response?.data?.message || 'Failed to block links');
		} finally {
			setIsLoading(false);
			setBlockOption('selected');
		}
	}, [action, blockOption, getLinksToProcess, handleApiResponse]);

	// Memoized handler for unblocking links
	const handleUnblockingSubmit = useCallback(async () => {
		const linksToUnblockObjects = getLinksToProcess(action);

		if (!linksToUnblockObjects.length) {
			showNotification('Error', 'No links selected');
			return;
		}

		// unblock API expects array of link IDs, so extract `id` from objects
		const linksToUnblock = linksToUnblockObjects.map((l) => l.id).filter(Boolean);

		setIsLoading(true);

		try {
			const response = await unblockLinksAPI({ ids: linksToUnblock });

			handleApiResponse(
				response.code === 200,
				`The selected link(s) are now removed from the block list.`,
				response.message || 'Failed to unblock links',
			);
		} catch (error: any) {
			console.error('Unblock links error:', error);
			showNotification('Error', error?.response?.data?.message || 'Failed to unblock links');
		} finally {
			setIsLoading(false);
		}
	}, [action, getLinksToProcess, handleApiResponse]);

	// Memoized handler for unblocking domains
	const handleUnblockDomainSubmit = useCallback(async () => {
		const linksToUnblock = getLinksToProcess(action);

		if (!linksToUnblock.length) {
			showNotification('Error', 'No domains selected');
			return;
		}

		// unblock domain API expects array of domain IDs, so extract `id` from objects
		const domainIds = linksToUnblock.map((d) => d.id).filter(Boolean);

		setIsLoading(true);

		try {
			const response = await unblockDomainAPI({ domains: domainIds });

			handleApiResponse(
				response.code === 200,
				`The selected domain(s) and all their link(s) are now removed from the block list.`,
				response.message || 'Failed to unblock domains',
			);
		} catch (error: any) {
			console.error('Unblock domain error:', error);
			showNotification(
				'Error',
				error?.response?.data?.message || 'Failed to unblock domains',
			);
		} finally {
			setIsLoading(false);
		}
	}, [action, getLinksToProcess, handleApiResponse]);

	// Memoized radio button component for block options
	const BlockOptionsRadioGroup = useMemo(
		() => (
			<ChecksGroup className='d-flex fs-12px'>
				<Checks
					type='radio'
					id='all'
					label='Block all link(s) under the same domain.'
					name='blockLink'
					value='all'
					onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
						setBlockOption(e.target.value as 'all' | 'selected')
					}
					checked={blockOption}
					isInline
				/>
				<Checks
					type='radio'
					id='selected'
					label='Block only selected link(s)'
					name='blockLink'
					value='selected'
					onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
						setBlockOption(e.target.value as 'all' | 'selected')
					}
					checked={blockOption}
					isInline
				/>
			</ChecksGroup>
		),
		[blockOption],
	);

	// Reset block option when modal closes
	if (!isModalOpen && blockOption !== 'selected') {
		setBlockOption('selected');
	}

	/* ========================================================
	 *                     SWITCH CASE
	 * ======================================================== */
	switch (action) {
		case 'delete':
		case 'bulk-delete':
			return (
				<GenericModal
					isOpen={isModalOpen}
					config={modalConfigs.deleteUrlLink}
					items={{ id: id || 'bulk' }}
					isLoading={isLoading}
					onClose={() => setIsModalOpen(false)}
					onProceed={() => {
						setIsLoading(true);
						setTimeout(() => {
							setIsLoading(false);
							setIsModalOpen(false);
						}, 3000);
					}}
				/>
			);

		/* -----------------------------
		 * BLOCK SINGLE LINKS & BULK BLOCK
		 * ----------------------------- */
		case 'block':
		case 'bulk-block':
			return (
				<GenericModal
					isOpen={isModalOpen}
					config={{
						...modalConfigs.blockSingleURL,
						message: (
							<>
								<p
									dangerouslySetInnerHTML={{
										__html: modalConfigs.blockSingleURL.message,
									}}
								/>
								{action === 'bulk-block' && hasBlockedItem && (
									<p>
										Some selected link(s) are already in the block list. Only
										unblocked link(s) will be added.
									</p>
								)}

								<p className='fw-medium'>Choose what to block:</p>

								{BlockOptionsRadioGroup}
								{blockOption === 'all' && (
									<Alert className='border-radius-8 bg-l10-warning mt-3 d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small'>
										<Icon
											color='warning'
											icon='info'
											size='2x'
											className='flex-shrink-0 fs-4'
										/>
										Selected link(s) may contain subdomain (e.g.,
										blog.example.com/...). When blocked by domain, the entire
										hostname (blog.example.com) will be blocked.
									</Alert>
								)}
							</>
						),
					}}
					items={{ id: 'bulk' }}
					isLoading={isLoading}
					onClose={() => setIsModalOpen(false)}
					onProceed={handleBlockingSubmit}
				/>
			);

		/* -----------------------------
		 * UNBLOCK & BULK UNBLOCK
		 * ----------------------------- */
		case 'unblock':
		case 'bulk-unblock':
			return (
				<GenericModal
					isOpen={isModalOpen}
					config={modalConfigs.unBlockSingleURL}
					items={{ id: id || 'bulk' }}
					isLoading={isLoading}
					onClose={() => setIsModalOpen(false)}
					onProceed={handleUnblockingSubmit}
				/>
			);

		/* -----------------------------
		 * UNBLOCK DOMAIN & BULK UNBLOCK DOMAIN
		 * ----------------------------- */
		case 'unblock-domain':
		case 'bulk-unblock-domain':
			return (
				<GenericModal
					isOpen={isModalOpen}
					config={
						action === 'bulk-unblock-domain'
							? modalConfigs.unBlockBulkDomain
							: modalConfigs.unBlockDomain
					}
					items={{ id: id || 'bulk' }}
					isLoading={isLoading}
					onClose={() => setIsModalOpen(false)}
					onProceed={handleUnblockDomainSubmit}
				/>
			);

		case 'edit':
			return null;

		case 'edit-link':
			return (
				<LinkFormDrawer
					open={isModalOpen}
					setOpen={() => setIsModalOpen(false)}
					initialData={modalState.initialData}
				/>
			);

		default:
			return null;
	}
};

export default RenderActionModal;
