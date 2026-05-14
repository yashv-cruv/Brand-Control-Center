import { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { debounce } from 'lodash';
import Icon from '@components/icon/Icon';
import AdPlacementFilter, {
	IEmbedItem,
	IPlacementItem,
} from '@common/partial/Settings/AdConfiguration/AdPlacementFilter';
import { checkPresetAttachmentsAPI } from '@lib/api/v2/presets';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import useEventOutside from '@hooks/useEventOutside';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { EnvironmentDropdown } from './EnvironmentDropdown';
import { TFormik } from './types';

interface IProps {
	formik: TFormik;
	sponsorshipId: string;
	saveAsDraftToForm: () => void;
	canCreateOrEdit?: boolean;
}

const PlacementAndEnvironmentField = ({
	formik,
	sponsorshipId,
	saveAsDraftToForm,
	canCreateOrEdit = true,
}: IProps) => {
	const [isFilterOpen, setIsFilterOpen] = useState(false);
	const [selectedPlacements, setSelectedPlacements] = useState<IPlacementItem[] | null>(
		formik.values.selectedPlacements,
	);
	const [selectedEmbeds, setSelectedEmbeds] = useState<IEmbedItem[] | null>(
		formik.values.selectedEmbeds,
	);
	const [showAggeressivePresetAlert, setShowAggeressivePresetAlert] = useState(false); // for future use when we want to show alert to user to activate aggressive preset if they select any placement or embed.
	const [openSettingsConfirmation, setOpenSettingsConfirmation] = useState(false);

	const displayPlacements = selectedPlacements ?? null;
	const displayEmbeds = selectedEmbeds ?? null;

	const placementFilterRef = useRef(null);

	const checkPresetAttachments = () => {
		if (!canCreateOrEdit) return;

		checkPresetAttachmentsAPI()
			.then(({ code, data }) => {
				if (code !== 200) {
					setShowAggeressivePresetAlert(false);
					return;
				}

				setShowAggeressivePresetAlert(data?.has_preset_with_placement_or_embed === false);
			})
			.catch(() => {
				setShowAggeressivePresetAlert(false);
			});
	};

	const getPlacementLabel = () => {
		const hasAllPlacements = displayPlacements === null;
		const hasAllEmbeds = displayEmbeds === null;
		const placementNames = hasAllPlacements ? null : displayPlacements.map((p) => p.name);
		const embedNames = hasAllEmbeds ? null : displayEmbeds.map((e) => e.name);

		let placementLabel = null;
		let embedLabel = null;

		if (hasAllPlacements) {
			placementLabel = 'All Placements';
		} else if (placementNames!.length > 0) {
			placementLabel =
				placementNames!.slice(0, 2).join(', ') +
				(placementNames!.length > 2 ? ` +${placementNames!.length - 2}` : '');
		}

		if (hasAllEmbeds) {
			embedLabel = 'All Embeds';
		} else if (embedNames!.length > 0) {
			embedLabel =
				embedNames!.slice(0, 2).join(', ') +
				(embedNames!.length > 2 ? ` +${embedNames!.length - 2}` : '');
		}

		const parts = [placementLabel, embedLabel].filter(Boolean);
		return parts.length > 0 ? parts.join(' & ') : 'Select Placements & Embeds';
	};

	const debouncedValidate = debounce((formikForm: TFormik) => {
		formikForm.validateField('placements');
		formikForm.validateField('embeds');
	}, 300);

	const handleApplyPlacementFilter = (placements: any, embeds: any) => {
		// This is values pass into payload directly
		formik.setFieldValue(
			'placements',
			Array.isArray(placements) ? placements?.map((el) => el._id) : placements,
		);
		formik.setFieldValue(
			'embeds',
			Array.isArray(embeds) ? embeds?.map((el) => el._id) : embeds,
		);

		formik.setFieldTouched('placements', true);
		formik.setFieldTouched('embeds', true);

		debouncedValidate(formik);
	};

	// Clicking outside to close
	const closeMenu = useCallback(() => {
		if (isFilterOpen !== null && !!setIsFilterOpen) {
			setIsFilterOpen(false);
		}
	}, [isFilterOpen, setIsFilterOpen]);

	useEventOutside(placementFilterRef, 'mousedown', closeMenu);

	useEffect(() => {
		checkPresetAttachments();
	}, []);

	return (
		<>
			{/* Confirmation modal before redirect to "Ads Configuration" page in settings */}
			<GenericModal
				config={modalConfigs.aggeressiveOpenSettings}
				isOpen={openSettingsConfirmation}
				onClose={() => setOpenSettingsConfirmation(false)}
				onProceed={() => saveAsDraftToForm()}
				isLoading={formik.isSubmitting}
			/>

			<div className='col-12'>
				<div ref={placementFilterRef} className='position-relative'>
					<FormGroup
						label='Your Placement'
						isRequired
						tooltipText='Choose where the sponsored post will appear'>
						<div
							className={classNames(
								'form-control d-flex align-items-center justify-content-between cursor-pointer',
								{
									'is-invalid pe-3':
										formik.errors.placements || formik.errors.embeds,
								},
								{ 'bg-gray-200 cursor-default': !canCreateOrEdit },
							)}
							style={{ minHeight: 40 }}
							onKeyDown={() => null}
							role='button'
							tabIndex={!canCreateOrEdit ? -1 : 0}
							onClick={() => {
								if (!canCreateOrEdit) return;
								setIsFilterOpen((prev) => !prev);
							}}>
							<span className='text-gray-800 fw-medium text-truncate me-2'>
								{getPlacementLabel()}
							</span>
							<Icon
								icon='KeyboardArrowDown'
								className='fs-4 text-gray-600 flex-shrink-0'
							/>
						</div>
						<span className='text-danger fs-12px'>
							{formik.errors.placements || formik.errors.embeds}
						</span>
					</FormGroup>
					{isFilterOpen && (
						<div
							className='position-absolute bg-white rounded-3 shadow w-100 start-0 top-100 overflow-hidden z-10 margin-top-4'
							style={{ maxHeight: 400 }}>
							<AdPlacementFilter
								selectedPlacements={displayPlacements}
								selectedEmbeds={displayEmbeds}
								onApply={(placements, embeds, aggeressivePresetChecked) => {
									handleApplyPlacementFilter(placements, embeds);
									setSelectedPlacements(placements);
									setSelectedEmbeds(embeds);
									setIsFilterOpen(false);

									// This is for future use when we want to activate aggressive preset from placement filter itself. Currently, we are showing an alert to user to activate aggressive preset from general settings if they select any placement or embed.
									if (aggeressivePresetChecked) {
										formik.setFieldValue(
											'is_activate_aggressive_preset',
											aggeressivePresetChecked,
										);
									}
								}}
								onClose={() => setIsFilterOpen(false)}
								presetId={sponsorshipId}
								type='sponsored'
								showAggeressivePresetAlert={showAggeressivePresetAlert}
								onClickSettingsCTA={() => setOpenSettingsConfirmation(true)}
							/>
						</div>
					)}
				</div>
			</div>

			<div className='col-12'>
				<FormGroup
					className='col-12'
					label='Environment'
					isRequired
					tooltipText='Select the platform environment where the sponsored post will be displayed'>
					<EnvironmentDropdown
						selectedEnvironments={formik.values.environments}
						setSelectedEnvironments={(value) => {
							formik.setFieldTouched('environments', true, false);
							formik.setFieldValue('environments', value, true);
						}}
						invalidFeedback={formik.errors.environments}
						disabled={!canCreateOrEdit}
					/>
				</FormGroup>
			</div>
		</>
	);
};

export { PlacementAndEnvironmentField };
