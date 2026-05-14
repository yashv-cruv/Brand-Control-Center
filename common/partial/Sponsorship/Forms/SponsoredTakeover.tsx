import React, { memo } from 'react';
import Icon from '@components/icon/Icon';
import Alert from '@components/bootstrap/Alert';
import Checks from '@components/bootstrap/forms/Checks';
import SectionTitle from './SectionTitle';
import { TFormik } from './types';
import { PlacementAndEnvironmentField } from './PlacementAndEnvironmentField';
import { getOrdinal } from '../../../../helpers/helpers';

interface IProps {
	formik: TFormik;
	sponsorshipId: string;
	selectedPostsCount: number;
	saveAsDraftToForm: () => void;
	canCreateOrEdit?: boolean;
}

const MAX_POSTS_LIMIT = process.env.NEXT_PUBLIC_SPONSORSHIP_POST_SELECTION_LIMIT || 20;

const AdTile = memo(({ isSelected }: { isSelected: boolean }) => {
	return (
		<div
			className={`w-44px border-radius-4 flex-shrink-0 ${
				isSelected ? 'bg-primary' : 'bg-gray-400'
			}`}
			style={{ aspectRatio: 9 / 16 }}>
			<div className='w-100 h-100 d-flex flex-column align-items-center justify-content-center position-relative'>
				<div className='position-absolute top-10'>
					{isSelected ? (
						<span className='fs-10px fw-medium text-white'>Ad</span>
					) : (
						<span className='fs-10px fw-medium text-white'>&nbsp;</span>
					)}
				</div>

				<div
					className='w-16px h-16px d-flex align-items-center justify-content-center rounded-circle'
					style={{
						backgroundColor: isSelected ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.18)',
					}}>
					<Icon
						icon='PlayArrow'
						className={`w-8px h-8px text-white {isSelected ? 'text-white' : ''}`}
						style={{ opacity: isSelected ? 0.85 : 0.7 }}
					/>
				</div>
			</div>
		</div>
	);
});

interface IAdsGrid {
	selectedPostsCount: number;
	allowContentAfterTakeover: boolean;
}

const AdsGrid = ({ selectedPostsCount, allowContentAfterTakeover }: IAdsGrid) => {
	const totalAds = allowContentAfterTakeover
		? MAX_POSTS_LIMIT
		: // If selectedPostsCount is 0, we should show the max limit of ads
			selectedPostsCount || MAX_POSTS_LIMIT;

	return (
		<div className='p-3 pb-0 pe-0 bg-gray-200 border-radius-10'>
			<div className='w-100 d-flex align-items-center gap-2 overflow-y-auto pb-3'>
				{Array.from({ length: totalAds }).map((_, idx) => (
					<div className='text-center' key={idx?.toString()}>
						<AdTile isSelected={idx < selectedPostsCount} />
						<span className='fs-10px fw-medium text-gray-600'>
							{getOrdinal(idx + 1)}
						</span>
					</div>
				))}
			</div>
		</div>
	);
};

const SponsoredTakeover = ({
	formik,
	sponsorshipId,
	selectedPostsCount,
	saveAsDraftToForm,
	canCreateOrEdit,
}: IProps) => {
	return (
		<div className='row g-3'>
			<div className='col-12'>
				<SectionTitle title='SPONSORED TAKEOVER' />
			</div>

			<PlacementAndEnvironmentField
				formik={formik}
				sponsorshipId={sponsorshipId}
				saveAsDraftToForm={saveAsDraftToForm}
				canCreateOrEdit={canCreateOrEdit}
			/>

			<div className='col-12'>
				<div className='row g-3'>
					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<span className='form-label m-0'>Position</span>
							{/* <Button color='primary' isLink>
								Edit Settings
							</Button> */}
						</div>
					</div>

					<div className='col-12'>
						<div className='d-flex align-items-center gap-3'>
							<Checks
								id='allow_content_after_takeover'
								type='switch'
								onChange={formik.handleChange}
								className='w-40px h-24px cursor-pointer'
								checked={formik.values.allow_content_after_takeover}
							/>
							<label htmlFor='allowOtherContent' className='form-label m-0'>
								Allow other content to appear after takeover
							</label>
						</div>
					</div>

					<div className='col-12'>
						<AdsGrid
							selectedPostsCount={selectedPostsCount}
							allowContentAfterTakeover={formik.values.allow_content_after_takeover}
						/>
					</div>

					{!formik.values.allow_content_after_takeover && selectedPostsCount < 5 && (
						<div className='col-12'>
							<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
								<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
								At least 5 videos are required when this setting is off.
							</Alert>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export { SponsoredTakeover };
