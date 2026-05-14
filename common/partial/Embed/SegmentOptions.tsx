// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable import/no-cycle */
import React, { FC, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import showNotification from '@components/extras/showNotification';
import Button from '@components/bootstrap/Button';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { createEmbedAPI, updateEmbedAPI } from '@lib/api/embed';
import { flexibleUrlRegex } from '@lib/regex';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { CardBody, CardFooter, CardFooterRight } from '@components/bootstrap/Card';
import { normalizeOctoSettings } from '@common/utils/octoSettingsHelper';
import TitleSection from './SegmentSections/TitleSection';
import ButtonSection from './SegmentSections/ButtonSection';
import EngagementDetailsSection from './SegmentSections/EngagementDetailsSection';
import LinksSection from './SegmentSections/LinksSection';
import MediaPlaySection from './SegmentSections/MediaPlaySection';
import ViewSettingsSection from './SegmentSections/ViewSettingsSection';
import EmbedCode from './EmbedCode';
// import SaveEmbed from './SaveAndUpdateModal';
import { useEmbedStore } from './store';
import { SegmentFormValues, ShowFieldSchema } from './type';
import { dashboardPagesMenu } from '../../../menu';

export type TShowField = {
	[key: string]: boolean;
};

interface ISegmentOptions {
	activeView: 'desktop' | 'mobile';
	embedName: string;
	showField: ShowFieldSchema;
	embedDetails: any;
	onUpdate(data: any): void;
	selectedCommunity: any;
	embedType: any;
	embedStyle: any;
	embedId: string;
	activeTab?: string;
	type?: string;
	isActive: boolean;
	isDisabled?: boolean;
}

const SegmentOptions: FC<ISegmentOptions> = ({
	activeView,
	embedName,
	showField,
	embedDetails,
	onUpdate,
	selectedCommunity,
	embedType,
	embedStyle,
	embedId,
	activeTab,
	type,
	isActive,
	isDisabled,
}) => {
	const { embedList, setIsRedirection, setIsFormikDirty, IsFormikDirty } = useEmbedStore();
	const router = useBrandRouter();
	const { track } = useRudderEvents();
	const [modalStatus, setModalStatus] = useState<boolean>(false);
	const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
	const [saveItemModal, setSaveItemModal] = useState({
		id: '',
	});
	const [isLoading, setIsLoading] = useState(false);
	const [payloadState, setPayloadState] = useState<any>(null);

	// Validation Schemas
	const validationSchema = Yup.object({
		headline: Yup.string().max(50, 'Headline must be at most 50 characters.'),
		subHeadline: Yup.string().max(50, 'Sub Headline must be at most 50 characters.'),
		buttonText: Yup.string().when('checkedHideButton', {
			is: (val: boolean) => val === true,
			then: (schema) =>
				schema
					.required('Button Text is mandatory')
					.max(24, 'Button Text must be at most 24 characters.')
					.matches(
						/^[^\s]+(\s[^\s]+)*$/, // No leading/trailing spaces and no multiple spaces in between
						'Button Text should not contain spaces before or after letters, and no multiple spaces between words.',
					)
					.test(
						'not-only-spaces',
						'Invalid Button Text.',
						(value: string) => value?.trim() !== '',
					),
			otherwise: (schema) => schema.notRequired(),
		}),
		buttonURL: Yup.string().when('checkedHideButton', {
			is: (val: boolean) => val === true,
			then: (schema) =>
				schema
					.matches(flexibleUrlRegex, 'Invalid URL')
					.required('Button URL is mandatory')
					.test(
						'not-only-spaces',
						'Invalid Button URL.',
						(value: string) => value?.trim() !== '',
					),
			otherwise: (schema) => schema.notRequired(),
		}),
	});

	const formik = useFormik<SegmentFormValues>({
		initialValues: {
			showNavigation: embedDetails?.customization?.show_navigation || false,
			headline:
				typeof embedDetails?.customization?.heading === 'string'
					? embedDetails.customization.heading
					: '',
			headingTextColor: embedDetails?.customization?.heading_text_color ?? '#212529',
			subHeadline: embedDetails?.customization?.sub_heading || '',
			subHeadingTextColor: embedDetails?.customization?.sub_heading_text_color ?? '#6C757D',
			checkedHideButton:
				// eslint-disable-next-line no-unneeded-ternary
				embedDetails?.customization?.cta_button?.text ||
				embedDetails?.customization?.cta_button?.url
					? true
					: false,
			buttonColor: embedDetails?.customization?.cta_button?.color ?? '#023F9A',
			buttonText: embedDetails?.customization?.cta_button?.text ?? '',
			buttonTextColor: embedDetails?.customization?.cta_button?.text_color ?? '#FFFFFF',
			buttonURL: embedDetails?.customization?.cta_button?.url ?? '',
			width: embedDetails?.customization?.dimensions?.width ?? 1080,
			height: embedDetails?.customization?.dimensions?.height ?? 800,
			enableFloatingView: embedDetails?.customization?.is_floating_view ?? false,
			enableExpandedView: embedDetails?.customization?.is_expanded_view ?? false,
			enablePopUpView: embedDetails?.customization?.is_popup_view ?? true,
			showUsername: embedDetails?.customization?.is_show_username ?? false,
			showViewCount: embedDetails?.customization?.is_show_view_count ?? false,
			showSocialInteractionData:
				embedDetails?.customization?.is_show_social_interaction_data ?? true,
			showLinks: embedDetails?.customization?.links?.is_show_links ?? false,
			linkPosition: embedDetails?.customization?.links?.position ?? 'overlay',
			autoplayVideo: embedDetails?.customization?.autoplay ?? true,
			feedDisplayPref: embedDetails?.customization?.feed_display_pref ?? 'default',
			loopVideo: embedDetails?.customization?.is_loop_video ?? false,
			feedScrollingBehavior: embedDetails?.customization?.scroll_behavior ?? 'free_scroll',
			carouselIcon: false,
			position: false,
			carouselStyle: embedDetails?.customization?.carousel_style ?? 'default',
			showSidePanel: embedDetails?.customization?.show_side_panel ?? true,
			showJoinCommunityButton:
				embedDetails?.customization?.show_join_community_button ?? true,
			showCommunityShareButton:
				embedDetails?.customization?.show_community_share_button ?? true,
			VideoCrop: embedDetails?.customization?.video_crop ?? true,

			enableEngagementTools: embedDetails?.customization?.is_enable_engagement_tools ?? true,

			repost: embedDetails?.customization?.enable_engagement_tools?.repost ?? true,
			spark: embedDetails?.customization?.enable_engagement_tools?.spark ?? true,
			comment: embedDetails?.customization?.enable_engagement_tools?.comment ?? true,
			share: embedDetails?.customization?.enable_engagement_tools?.share ?? true,
			octo: embedDetails?.customization?.enable_engagement_tools?.octo ?? true,
			octoContentOrder: normalizeOctoSettings(embedDetails?.octo_settings).content_order,

			enableRedirection: embedDetails?.customization?.is_enable_redirection ?? true,

			community: embedDetails?.customization?.enable_redirection_tools?.community ?? true,
			group: embedDetails?.customization?.enable_redirection_tools?.group ?? true,
			user: embedDetails?.customization?.enable_redirection_tools?.user ?? true,
		},
		validationSchema,
		validateOnChange: false,
		validateOnBlur: true,
		validateOnMount: true,
		enableReinitialize: false,
		onSubmit: (values) => {
			const customization = {
				show_navigation: values?.showNavigation,
				heading: values?.headline,
				heading_text_color: values?.headingTextColor,
				sub_heading_text_color: values?.subHeadingTextColor,
				sub_heading: values?.subHeadline,
				cta_button: {
					text: values.buttonText?.trim(),
					url: values.buttonURL,
					color: values?.buttonColor,
					text_color: values?.buttonTextColor,
				},
				dimensions: {
					width: Number(values?.width),
					height: Number(values?.height),
				},
				is_floating_view: values?.enableFloatingView,
				is_expanded_view: values?.enableExpandedView,
				is_popup_view: values?.enablePopUpView,
				...(values?.enablePopUpView &&
					activeTab === 'Expand View' && { is_show_popup_by_default: true }),
				is_show_username: values?.showUsername,
				is_show_view_count: values?.showViewCount,
				is_enable_engagement_tools: values?.enableEngagementTools,
				enable_engagement_tools: {
					repost: values?.repost,
					spark: values?.spark,
					comment: values?.comment,
					share: values?.share,
					octo: values?.octo,
				},
				is_show_social_interaction_data: values?.showSocialInteractionData,
				links: {
					is_show_links: values?.showLinks,
					position: values?.showLinks ? values?.linkPosition : 'overlay',
				},
				autoplay: values?.autoplayVideo,
				feed_display_pref: values?.feedDisplayPref,
				is_loop_video: values?.loopVideo,
				is_carousel_icon: values?.carouselIcon,
				position: values?.position,
				carousel_style: values?.carouselStyle,
				show_side_panel: values?.showSidePanel,
				show_join_community_button: values?.showJoinCommunityButton,
				show_community_share_button: values?.showCommunityShareButton,
				video_crop: values?.VideoCrop,
				is_enable_redirection: values?.enableRedirection,
				enable_redirection_tools: {
					community: values?.community,
					group: values?.group,
					user: values?.user,
				},
				// Ensure selectedCommunity is an array
				communities: (selectedCommunity || []).map((communityObj: any) => ({
					community_id:
						communityObj?.community?.id ||
						embedDetails?.customization?.communities?.[0]?.community_id ||
						'',
					community_name:
						communityObj?.community?.value ||
						embedDetails?.customization?.communities?.[0]?.community_name ||
						'',
				})),
				community_ids: (selectedCommunity || []).map(
					(communityObj: any) =>
						communityObj?.community?.id ||
						embedDetails?.customization?.communities?.[0]?.community_id ||
						'',
				),
				community_loop_ids: (selectedCommunity || []).flatMap((communityObj: any) =>
					(communityObj.group || []).map((group: any) => ({
						loop_id: group.id || '',
						community_id: communityObj?.community?.id || '',
					})),
				),
				community_loops: (selectedCommunity || []).flatMap((communityObj: any) =>
					(communityObj.group || []).map((group: any) => ({
						community_id: communityObj?.community?.id || '',
						community_name: communityObj?.community?.value || '',
						loop_id: group.id || '',
						loop_name: group.value || '',
					})),
				),
			};

			const payload = {
				...embedDetails,
				style: embedStyle,
				type: embedType,
				name: embedName,
				customization,
				octo_settings: {
					content_order: values?.octoContentOrder,
				},
			};
			onUpdate(payload);
			setPayloadState(payload);
			const isEmbedTypeChanged = embedType !== embedDetails?.type;
			const isEmbedStyleChanged = embedStyle !== embedDetails?.style;

			const isTypeNotAllowed = ![
				'isDefault',
				'isDuplicate',
				'isEdit',
				'new',
				'generated',
			].includes(type ?? '');

			if (isEmbedTypeChanged || isTypeNotAllowed || isEmbedStyleChanged) {
				const isUpdated =
					isTypeNotAllowed &&
					JSON.stringify(formik.values) !== JSON.stringify(formik.initialValues);

				setIsFormikDirty(isEmbedTypeChanged || isEmbedStyleChanged || isUpdated);
			}
		},
	});

	useEffect(() => {
		formik.submitForm();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [embedType, embedStyle, selectedCommunity]);

	const SaveAndUpdate = () => {
		setIsLoading(true);
		// setResponse(false);
		const updatedEmbedDetails = {
			...payloadState,
			name: embedName,
			customization: {
				...payloadState.customization,
				dimensions: {
					...payloadState.customization.dimensions,
					...(activeView === 'mobile' && {
						width: 1080,
						height: 800,
					}),
				},
			},
			is_live: isActive,
		};
		updateEmbedAPI(embedDetails._id, updatedEmbedDetails)
			.then((data) => {
				if (data.code === 200) {
					// setResponse(true);
					onUpdate(data.data);
					showNotification('Success!', 'Embed data updated');
					setIsSaveModalOpen(false);
					setIsRedirection(true);
					setIsFormikDirty(false);

					track('EmbedEdited', {
						embed_name: embedName,
						embed_type: payloadState?.type,
						embed_style: payloadState?.style,
						embed_size: payloadState?.customization?.dimensions,
						show_navigation: payloadState?.customization?.show_navigation,
						enable_engagement_tools:
							payloadState?.customization?.is_enable_engagement_tools,
						show_links: payloadState?.customization?.links?.is_show_links,
						loop_video: payloadState?.customization?.is_loop_video,
					});
				}
			})
			.catch((error) => {
				console.error('UPDATE EMBED ERROR::', error);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	const saveAndUpdatePreview = () => {
		const payload = {
			...payloadState,
			name: embedName ?? `Embed ${embedList.length + 1}`,
		};
		setIsLoading(true);
		createEmbedAPI(payload)
			.then((data) => {
				if (data.code === 200) {
					router.push(
						`${dashboardPagesMenu.grow.subMenu.embed.path}/${data.data._id}?type=generated`,
					);
					track('EmbedCreated', payload);
					setIsRedirection(true);
					setIsFormikDirty(false);
				}
			})
			.catch((error) => {
				console.error('CREATE EMBED ERROR::', error);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	const embedHeightWidthConfig = {
		standard_wall: { width: 1080, height: 800 },
		feed: { width: 300, height: 600 },
		carousel: { width: 800, height: 600 },
		list: { width: 1080, height: 800 },
	};

	useEffect(() => {
		if (!embedDetails) return;

		let width = embedDetails?.customization?.dimensions?.width;
		let height = embedDetails?.customization?.dimensions?.height;

		if ((!width || !height) && embedStyle) {
			// @ts-ignore
			const config = embedHeightWidthConfig[embedStyle];
			if (config) {
				width = width || config.width;
				height = height || config.height;
			}
		}

		if (activeView) {
			const isMobile = activeView === 'mobile';
			if (isMobile) {
				width = 300;
				height = 600;
			}
		}

		const payload = {
			...embedDetails,
			customization: {
				...embedDetails.customization,
				dimensions: {
					width,
					height,
				},
			},
		};

		onUpdate(payload);

		if (formik.values.width !== width || formik.values.height !== height) {
			formik.setFieldValue('width', width);
			formik.setFieldValue('height', height);
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [embedStyle, activeView]);

	return (
		<>
			<EmbedCode
				isOpen={modalStatus}
				setIsOpen={setModalStatus}
				embedId={embedId}
				embedDetails={embedDetails}
			/>
			{/* <SaveEmbed
				isOpen={isSaveModalOpen}
				setIsOpen={setIsSaveModalOpen}
				saveItem={saveItemModal}
				isLoading={isLoading}
				onSubmit={(id: string) => {
					if (id === 'preview') {
						saveAndUpdatePreview();
					} else {
						SaveAndUpdate();
					}
				}}
			/> */}
			<GenericModal
				isOpen={isSaveModalOpen}
				config={modalConfigs.saveAndUpdateEmbed}
				items={saveItemModal}
				isLoading={isLoading}
				onClose={() => setIsSaveModalOpen(false)}
				onProceed={(id: any) => {
					if (id === 'preview') {
						saveAndUpdatePreview();
					} else {
						SaveAndUpdate();
					}
				}}
			/>
			<CardBody
				className='embed-options py-0 pb-3 overflow-y-auto overflow-x-hidden'
				isScrollable
				style={{
					height:
						embedStyle !== 'standard_wall'
							? 'calc(100vh - 306px)'
							: 'calc(100vh - 257px)',
				}}>
				{(showField?.heading ||
					showField?.sub_heading ||
					showField?.heading_text_color ||
					showField?.sub_heading_text_color) && (
					<TitleSection
						formik={formik}
						showField={showField}
						setIsFormikDirty={setIsFormikDirty}
						isDisabled={isDisabled}
					/>
				)}
				{(showField?.button || showField?.button_color || showField?.button_text_color) && (
					<ButtonSection
						formik={formik}
						showField={showField}
						setIsFormikDirty={setIsFormikDirty}
						isDisabled={isDisabled}
					/>
				)}
				{(showField?.embed_size ||
					showField?.floating_view ||
					showField?.expanded_view ||
					showField?.popup_view) && (
					<ViewSettingsSection
						formik={formik}
						showField={showField}
						activeView={activeView}
						setIsFormikDirty={setIsFormikDirty}
						isDisabled={isDisabled}
					/>
				)}
				{(showField?.show_username ||
					showField?.show_view_count ||
					showField?.engagement_options ||
					showField?.social_interaction) && (
					<EngagementDetailsSection
						formik={formik}
						showField={showField}
						setIsFormikDirty={setIsFormikDirty}
						activeTab={activeTab}
						embedStyle={embedStyle}
						isDisabled={isDisabled}
					/>
				)}
				{(showField?.show_links || showField?.position_link) &&
					activeTab === 'Embed View' && (
						<LinksSection
							formik={formik}
							showField={showField}
							setIsFormikDirty={setIsFormikDirty}
							isDisabled={isDisabled}
						/>
					)}
				{(showField?.autoplay || showField?.loop_video || showField?.carousel_style) && (
					<MediaPlaySection
						formik={formik}
						showField={showField}
						setIsFormikDirty={setIsFormikDirty}
						isDisabled={isDisabled}
					/>
				)}
			</CardBody>
			<CardFooter className='px-3 border-top'>
				<CardFooterRight>
					{embedId !== 'preview' && !IsFormikDirty && (
						<Button color='primary' onClick={() => setModalStatus(true)}>
							View Embed Code
						</Button>
					)}
					{embedId === 'preview' && (
						<Button
							isDisable={
								isDisabled ||
								Object.keys(formik.errors).length > 0 ||
								!payloadState ||
								(formik.values.checkedHideButton &&
									(!formik.values.buttonText || !formik.values.buttonURL))
							}
							color='primary'
							onClick={() => {
								setSaveItemModal({
									id: embedId,
								});
								setIsSaveModalOpen(true);
							}}>
							Generate Code
						</Button>
					)}
					{embedId !== 'preview' && IsFormikDirty && (
						<Button
							isDisable={
								Object.keys(formik.errors).length > 0 ||
								!payloadState ||
								(formik.values.checkedHideButton &&
									(!formik.values.buttonText || !formik.values.buttonURL))
							}
							color='primary'
							onClick={() => {
								setSaveItemModal({
									id: embedId,
								});
								setIsSaveModalOpen(true);
							}}>
							Save and Update
						</Button>
					)}
				</CardFooterRight>
			</CardFooter>
		</>
	);
};

export default SegmentOptions;
