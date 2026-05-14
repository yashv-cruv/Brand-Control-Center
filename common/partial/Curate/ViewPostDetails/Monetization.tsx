import React, { useCallback, useEffect, useState } from 'react';
import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { SponsorshipList } from '@common/partial/Sponsorship';
import { getSponsorshipsListAPI } from '@lib/api/v2/sponsorship';
import { updatePostAPI } from '@lib/api/post';
import { updateCuratePostAPI } from '@lib/api/curate-post';
import showNotification from '@components/extras/showNotification';
import { getHouseAdsCountAPI } from '@lib/api/v2/presets';
import { dashboardPagesMenu } from '../../../../menu';

interface IMonetization {
	type?: 'approved' | 'not-approved';
	videoId?: string;
	onHouseAdToggle?: (isChecked: boolean) => void;
	monitizationType?: 'sponsored' | 'house_ad' | 'organic';
	isDestinationBrand?: boolean;
}

/**
 * Monetization Component
 * Component used to manage monetization options for a post.
 * ------------------------------------------------------------------
 * Monetization Options:
 * - Add House Ad Modal
 * - Remove House Ad Modal
 * - Monetization Header
 * - House Ad Checkbox with tooltip
 * ------------------------------------------------------------------
 * Behavior:
 * - "Add Sponsorship" button is disabled if the post is not approved or if House Ad is already enabled.
 * - Clicking the button opens a confirmation modal to add sponsorship.
 * - Toggling the House Ad checkbox opens a confirmation modal to either add or remove the House Ad.
 */

const Monetization: React.FC<IMonetization> = ({
	type,
	videoId,
	onHouseAdToggle,
	monitizationType,
	isDestinationBrand,
}) => {
	const router = useBrandRouter();
	const [isOpenAdd, setIsOpenAdd] = useState(false);
	const [isOpenRemove, setIsOpenRemove] = useState(false);
	const [isHouseAd, setIsHouseAd] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isHouseAdOne, setIsHouseAdOne] = useState(false);
	const [isHouseAdZero, setIsHouseAdZero] = useState(false);
	const [sponsorships, setSponsorships] = useState<any>([]);
	const [selectedSponsorshipId, setSelectedSponsorshipId] = useState('0');
	const [houseAdCount, setHouseAdCount] = useState(0);

	const isApproved = type === 'approved';

	// Button should be disabled if:
	// Post is NOT approved
	// OR House Ad is already enabled
	const isButtonDisabled = !isApproved || isHouseAd;

	// Returns tooltip message based on current state
	const getTooltipMessage = () => {
		if (!isApproved) {
			return 'Only approved posts can be used for sponsorship';
		}
		if (isHouseAd) {
			return 'Remove a selection of House Ad to add sponsorship to this post';
		}
		return '';
	};

	const tooltipMessage = getTooltipMessage();

	// Handles checkbox click
	const handleToggle = () => {
		if (houseAdCount === 0) {
			setIsHouseAdZero(true);
			return;
		}
		if (houseAdCount === 1 && isHouseAd) {
			setIsHouseAdOne(true);
		} else {
			// eslint-disable-next-line no-lonely-if
			if (!isHouseAd) {
				setIsOpenAdd(true);
			} else {
				setIsOpenRemove(true);
			}
		}
	};

	// fetch sponsorships list for the post
	const fetchSponsorships = useCallback(async () => {
		if (!videoId) return;
		setIsLoading(true);
		try {
			const payload = {
				page: 0,
				limit: 50,
				video_ids: [videoId],
			};
			const response = await getSponsorshipsListAPI(payload);
			setSponsorships(response.sponsored ?? []);
		} catch {
			// error handled inside API function
		} finally {
			setIsLoading(false);
		}
	}, [videoId]);

	// fetch house ads count for the post
	const getHouseAdsCount = useCallback(async () => {
		if (!videoId) return;
		setIsLoading(true);
		try {
			const response = await getHouseAdsCountAPI({ is_preset_screen: false });
			if (response.code === 200) {
				const count = response.data.house_ads_count;
				setHouseAdCount(count);
			}
		} catch {
			// error handled inside API function
		} finally {
			setIsLoading(false);
		}
	}, [videoId]);

	// Fetch sponsorships on component mount
	useEffect(() => {
		fetchSponsorships();
		getHouseAdsCount();
	}, [fetchSponsorships, getHouseAdsCount]);

	// Set initial House Ad state based on monetization type
	useEffect(() => {
		if (monitizationType === 'house_ad') {
			setIsHouseAd(true);
		} else {
			setIsHouseAd(false);
		}
	}, [monitizationType]);

	// Handles adding or removing House Ad based on the status parameter
	const handleEditPost = (status: boolean) => {
		const payload = {
			cv_id: videoId,
			attributes: {
				is_house_ad: status,
			},
		};
		setIsLoading(true);
		const apiCall =
			type === 'not-approved' ? updateCuratePostAPI(payload) : updatePostAPI(payload);
		apiCall
			.then((data) => {
				if (data.code === 200) {
					showNotification('Success', 'House ad successfully updated.');
					setIsHouseAd(status);
					onHouseAdToggle?.(status);
				}
			})
			.catch(() => {
				showNotification('Error', 'Failed to update house ad status. Please try again.');
			})
			.finally(() => {
				setIsOpenAdd(false);
				setIsOpenRemove(false);
				setIsLoading(false);
				setIsHouseAdZero(false);
			});
	};

	return (
		<>
			{/* ---------------- house_ads_count === 1 Modal ---------------- */}
			<GenericModal
				config={modalConfigs.houseAdsOne}
				isOpen={isHouseAdOne}
				onClose={() => setIsHouseAdOne(false)}
				isLoading={isLoading}
			/>

			{/* ---------------- house_ads_count === 0 Modal ---------------- */}
			<GenericModal
				config={modalConfigs.houseAdsZero}
				isOpen={isHouseAdZero}
				onClose={() => setIsHouseAdZero(false)}
				onProceed={() => {
					handleEditPost(true);
				}}
				isLoading={isLoading}
			/>

			{/* ---------------- Add House Ad Modal ---------------- */}
			<GenericModal
				config={modalConfigs.houseAd}
				isOpen={isOpenAdd}
				onClose={() => setIsOpenAdd(false)}
				onProceed={() => handleEditPost(true)}
				isLoading={isLoading}
			/>

			{/* ---------------- Remove House Ad Modal ---------------- */}
			<GenericModal
				config={modalConfigs.removeHouseAd}
				isOpen={isOpenRemove}
				onClose={() => setIsOpenRemove(false)}
				onProceed={() => handleEditPost(false)}
				isLoading={isLoading}
			/>

			{/* ---------------- Monetization Header ---------------- */}
			<div className='col-12 mt-4'>
				<div className='d-flex align-items-center justify-content-between w-100'>
					<p className='text-gray-800 fs-14px m-0'>Monetization</p>

					<Tooltips
						className={classNames('ms-2 mb-3', {
							'd-block': isButtonDisabled,
							'd-none': !isButtonDisabled,
						})}
						placement='right'
						title={tooltipMessage}>
						<div>
							<Button
								icon='Add'
								color='primary'
								isDisable={isButtonDisabled}
								isLight
								onClick={() => {
									router.push(
										`${dashboardPagesMenu.monetize.subMenu.sponsorship.path}/new/configuration?first_video_id=${videoId}`,
									);
								}}>
								Add to Sponsorship
							</Button>
						</div>
					</Tooltips>
				</div>
			</div>

			{/* ---------------- Sponsorship List ---------------- */}
			{monitizationType === 'sponsored' && (
				<div className='col-12'>
					{isLoading ? (
						<div className='d-flex flex-row gap-2 mt-3 w-100 overflow-x-scroll'>
							{Array.from({ length: 3 }).map(() => (
								<div
									className='skeleton flex-shrink-0'
									style={{ width: 290, height: 140 }}
								/>
							))}
						</div>
					) : (
						<SponsorshipList
							sponsorships={sponsorships}
							isLoading={isLoading}
							selectedSponsorshipId={selectedSponsorshipId}
							setSelectedSponsorshipId={setSelectedSponsorshipId}
							isPostDetailsPage
							onRefresh={fetchSponsorships}
							isMonetizationSection
						/>
					)}
				</div>
			)}

			{/* ---------------- House Ad Checkbox ---------------- */}
			{isDestinationBrand && (
				<div className='col-12 mt-3'>
					<div className='d-flex align-items-center'>
						<Tooltips
							title='Remove this post from sponsorships to mark as House Ad'
							placement='top'
							className={classNames('mb-3', {
								'd-block': sponsorships.length > 0,
								'd-none': sponsorships.length === 0,
							})}>
							<div>
								<Checks
									id='houseAdChecked'
									type='checkbox'
									size='md'
									checked={isHouseAd}
									disabled={sponsorships.length > 0}
									onChange={handleToggle}
									className={classNames(
										'z-3 border  w-16px h-16px cursor-pointer',
										{
											'border-gray-300': sponsorships.length > 0,
											'border-gray-500': sponsorships.length === 0,
										},
									)}
								/>
							</div>
						</Tooltips>
						<small className='text-gray-900 fs-14px'>
							House Ad
							<Tooltips
								title='House Ad will be a used as fallback in the waterfall for all ad placement configurations'
								placement='top'
								className='mb-3'>
								<Icon
									icon='InfoOutline'
									className='text-gray-600 fs-19px ms-2'
									size='lg'
								/>
							</Tooltips>
						</small>
					</div>
				</div>
			)}
		</>
	);
};

export default Monetization;
