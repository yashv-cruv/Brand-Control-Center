import { NextPage } from 'next';
import Head from 'next/head';
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import EmailEditor, { EditorRef, EmailEditorProps } from 'react-email-editor';
import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Button from '@components/bootstrap/Button';
import Card, { CardFooter, CardFooterRight } from '@components/bootstrap/Card';
import SectionSelectionPopup, { Section } from '@components/email/SectionSelectionPopup';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import {
	getBrandEmailTemplates,
	getEmailTemplateDetail,
	updateEmailTemplate,
} from '@lib/api/emailCommunication';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import SelectWithSearch from '@components/forms/SelectWithSearch';
import Input from '@components/bootstrap/forms/Input';
import { fetchNotificationProvidersAPI } from '@lib/api/outboundCommunications';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { getBrandAssetsAPI } from '@lib/api/v2/brand';
import { hasPermission } from '@common/function/permissionUtils';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import {
	getReverseVariableMap,
	getStaticMergeTags,
	getVariableMap,
	replaceVariablesInObject,
	restoreVariablesInObject,
	restoreVariablesInString,
} from '@components/email/utils';
import { TEmailTableData } from '@common/partial/Grow/Emails/Communications/EmailTable';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { dashboardPagesMenu } from '../../../../../../menu';

interface TDesignDetails {
	subject: string;
	template_id: string;
	workflow_name: string;
	body: string;
	json: any;
	type: number;
	frequency: number;
	name: string;
}

interface TEmailProvider {
	fromEmail: string;
	fromName: string;
}

type TBrandAssets = {
	brand_web_logo: string;
	brand_colors: { primary: { primary: string; primary_100: string; primary_200: string } };
};

const DEFAULT_EMAIL_PROVIDER = {
	fromEmail: 'updates@begenuin.com',
	fromName: 'Genuin',
};

const Id: NextPage = () => {
	const router = useBrandRouter();
	const emailEditorRef = useRef<EditorRef | null>(null);

	// State declarations
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [allEmailTemplates, setAllEmailTemplates] = useState<TEmailTableData[]>([]);
	const [selectedDetails, setSelectedDetails] = useState<TDesignDetails | undefined>();
	const [isPopupOpen, setIsPopupOpen] = useState<boolean>(false);
	const [emailprovider, setEmailProvider] = useState<TEmailProvider>(DEFAULT_EMAIL_PROVIDER);
	const [subjectError, setSubjectError] = useState<boolean>(false);
	const [brandAssets, setBrandAssets] = useState<TBrandAssets | null>(null);

	useEffect(() => {
		getBrandAssetsAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					setBrandAssets(data);
				}
			})
			.catch(() => setBrandAssets(null));
	}, []);

	// Create a memoized variable map for the current workflow
	const variableMap = useMemo(() => {
		if (!brandAssets || !selectedDetails?.workflow_name) return {};
		return getVariableMap(selectedDetails?.workflow_name, brandAssets);
	}, [selectedDetails?.workflow_name, brandAssets]);

	const reverseVariableMap = useMemo(() => {
		if (!brandAssets?.brand_colors?.primary?.primary_200) return {};
		return getReverseVariableMap(variableMap, brandAssets);
	}, [brandAssets, variableMap]);

	// Memoized functions with useCallback - optimized dependencies
	const fetchEmailTemplate = useCallback(async (template_id: string) => {
		try {
			const res = await getEmailTemplateDetail({ template_id });
			setSelectedDetails(res.data.template);
			setSubjectError(false);
		} catch (err) {
			console.log('Error fetching template:', err);
		}
	}, []);

	const fetchEmailTemplates = useCallback(async () => {
		try {
			const res = await getBrandEmailTemplates();
			setAllEmailTemplates(res.data.templates);
		} catch (err) {
			console.log('Error fetching Emails:', err);
		}
	}, []);

	const fetchEmailProvider = useCallback(async () => {
		try {
			const res = await fetchNotificationProvidersAPI();
			const { email } = res.data.notification_providers;
			if (email) {
				if (email.identifier === 'Genuin') {
					setEmailProvider({
						fromEmail: email.from_email,
						fromName: email.from_name,
					});
				} else {
					setEmailProvider({
						fromEmail: email.from,
						fromName: email.senderName,
					});
				}
			} else {
				setEmailProvider(DEFAULT_EMAIL_PROVIDER);
			}
		} catch (err) {
			console.log('Error fetching Emails:', err);
			// Fallback to default if error occurs
			setEmailProvider(DEFAULT_EMAIL_PROVIDER);
		}
	}, []);

	// Simplified variable-related functions that use memoized maps
	const prepareDesignWithVariables = useCallback(
		(design: any): any => {
			if (!selectedDetails?.workflow_name) return design;
			return replaceVariablesInObject(design, variableMap);
		},
		[selectedDetails?.workflow_name, variableMap],
	);

	const restoreVariablesInDesign = useCallback(
		(design: any): any => {
			if (!selectedDetails?.workflow_name) return design;
			return restoreVariablesInObject(design, reverseVariableMap);
		},
		[selectedDetails?.workflow_name, reverseVariableMap],
	);

	// Initialize data on component mount
	useEffect(() => {
		if (!router.isReady) return;

		const initData = async () => {
			if (router.query?.id !== 'new') {
				if (typeof router.query?.id === 'string') {
					await fetchEmailTemplate(router.query.id);
				}
			} else {
				setSelectedDetails({
					subject: '',
					template_id: '',
					workflow_name: '',
					body: '',
					json: {},
					type: 0,
					frequency: 0,
					name: '',
				});
			}

			// Run these requests in parallel
			await Promise.all([fetchEmailTemplates(), fetchEmailProvider()]);
		};

		initData();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router?.isReady, router?.query?.id]);

	// Load design when template details change
	useEffect(() => {
		const unlayer = emailEditorRef.current?.editor;
		if (selectedDetails && unlayer) {
			if (selectedDetails.json && Object.keys(selectedDetails.json).length !== 0) {
				const preparedDesign = prepareDesignWithVariables(selectedDetails.json);
				unlayer.loadDesign(preparedDesign);
			}
		}
	}, [selectedDetails, prepareDesignWithVariables]);

	// Validate form fields - only depends on specific properties
	const validateForm = useCallback(() => {
		const subject = selectedDetails?.subject;
		const workflowName = selectedDetails?.workflow_name;
		let isValid = true;

		// Check if subject is empty
		if (!subject || subject.trim() === '') {
			setSubjectError(true);
			isValid = false;
			showNotification('Error', 'Subject is required.');
		} else {
			setSubjectError(false);
		}

		// Check if workflow name is empty
		if (!workflowName || workflowName.trim() === '') {
			showNotification('Error', 'Workflow name is required.');
			isValid = false;
		}

		return isValid;
	}, [selectedDetails?.subject, selectedDetails?.workflow_name]);

	// Handle save design - optimized to use the specific properties needed
	const saveDesign = useCallback(() => {
		// Validate form fields before proceeding
		if (!validateForm()) {
			return;
		}

		setIsLoading(true);
		const unlayer = emailEditorRef.current?.editor;

		unlayer?.exportHtml(async (data: { html: any; design: any }) => {
			try {
				const { html, design } = data;
				const designWithVariables = restoreVariablesInDesign(design);
				const htmlWithVariables = restoreVariablesInString(html, reverseVariableMap);

				// Create the updated details
				const updatedDetails: TDesignDetails = {
					...selectedDetails!,
					body: htmlWithVariables,
					json: designWithVariables,
				};

				const details = await updateEmailTemplate(
					updatedDetails,
					updatedDetails.template_id,
				);

				updatedDetails.template_id = details.data.template_id;

				// Update the state
				setSelectedDetails(updatedDetails);
				showNotification('Success', 'Email updated successfully!');
			} catch (error) {
				console.error('Error updating email template:', error);
				showNotification('Error', 'Failed to update email template.');
			} finally {
				setIsLoading(false);
			}
		});
	}, [validateForm, selectedDetails, restoreVariablesInDesign, reverseVariableMap]);

	// Handle section selection from popup - dependency removed as it's not needed
	const handleSectionSelect = useCallback((section: Section) => {
		const unlayer = emailEditorRef.current?.editor;
		if (unlayer) {
			unlayer.saveDesign((design: any) => {
				design.body.rows.push(section.design);
				unlayer.loadDesign(design);
			});
		}
	}, []);

	// Email editor event handlers
	const onDesignLoad = useCallback(() => {
		// console.log('onDesignLoad', data);
	}, []);

	const onLoad: EmailEditorProps['onLoad'] = useCallback(
		(unlayer: { addEventListener: (arg0: string, arg1: (data: any) => void) => void }) => {
			unlayer.addEventListener('design:loaded', onDesignLoad);
			// @ts-ignore
			// unlayer.loadDesign(sample);
		},
		[onDesignLoad],
	);

	// Template selection handler
	const handleTemplateSelect = useCallback(
		(e: { value: string }) => {
			// Find the matching template to get its template_id
			const selectedTemplate = allEmailTemplates.find(
				(template) => template.workflow_name === e.value,
			);

			if (selectedTemplate?.template_id) {
				// Call API with the template_id
				fetchEmailTemplate(selectedTemplate.template_id);

				// Update state with both workflow_name and template_id
				setSelectedDetails((prev) => {
					if (!prev) return prev;
					return {
						...prev,
						workflow_name: e.value,
						template_id: selectedTemplate.template_id,
					};
				});
			} else {
				console.error('Template ID not found for workflow name:', e.value);
			}
		},
		[fetchEmailTemplate, allEmailTemplates],
	);

	// Form field handlers - simplified
	const handleSubjectChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		const newSubject = e.target.value;
		setSelectedDetails((prev) => (prev ? { ...prev, subject: newSubject } : prev));

		// Clear error when user starts typing
		if (newSubject.trim() !== '') {
			setSubjectError(false);
		}
	}, []);

	const handleSubjectBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
		if (!e.target.value || e.target.value.trim() === '') {
			setSubjectError(true);
		}
	}, []);

	const handleWorkflowNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		setSelectedDetails((prev) => (prev ? { ...prev, workflow_name: e.target.value } : prev));
	}, []);

	const mergeTags = getStaticMergeTags();

	return (
		<PageWrapper>
			<Head>
				<title>Email Editor</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<SubHeader className='mb-2 mt-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: 'Email',
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.emailCommunication.path,
								),
							},
							{ title: 'Edit Email', to: '' },
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>

			<SubHeader className='rounded-1 mb-1'>
				<div className='d-flex m-2 px-1 mx-1'>
					<div className='col-5 d-flex align-items-center'>
						{emailprovider && (
							<>
								<span className='text-gray-600 fw-medium'> From: &nbsp;</span>
								<span className='text-black fw-medium'>
									{`${emailprovider?.fromName} <${emailprovider?.fromEmail}> `}
								</span>
							</>
						)}
					</div>
					<div className='col-7'>
						<InputGroup isWrap>
							<InputGroupText tag='label' htmlFor='embed' className='fw-medium'>
								Template
							</InputGroupText>
							{selectedDetails?.workflow_name !== '' ? (
								<SelectWithSearch
									label=''
									width='100%'
									style={{ flex: 1 }}
									onSelect={handleTemplateSelect}
									name='custom-select'
									searchInputPlaceholder='Search Template'
									value={selectedDetails?.workflow_name || ''}
									list={allEmailTemplates.map((item: TEmailTableData) => ({
										value: item.workflow_name,
										label: item.name,
									}))}
									isMenuOpen={false}
								/>
							) : (
								<Input
									id='templateName'
									placeholder='Template Name'
									aria-label='Template Name'
									aria-describedby='templateName'
									value={selectedDetails?.workflow_name || ''}
									onChange={handleWorkflowNameChange}
								/>
							)}
						</InputGroup>
					</div>
				</div>
				<div className='mb-2 px-0'>
					<div className='col-12 pr-0'>
						<InputGroup isWrap>
							<InputGroupText className='text-gray-600 fw-medium'>
								Subject
							</InputGroupText>
							<Input
								className={classNames('fw-medium text-gray-900', {
									'is-invalid': subjectError,
								})}
								placeholder='Enter Subject'
								ariaLabel='Subject'
								value={selectedDetails?.subject || ''}
								onChange={handleSubjectChange}
								onBlur={handleSubjectBlur}
								required
							/>
						</InputGroup>
					</div>
				</div>
				<Alert
					isLight
					color='warning'
					className='d-flex flex-nowrap align-items-center m-0 gap-2 py-2 bg-l10-warning small text-gray-700 border-radius-8 mb-2'>
					<Icon icon='Info' color='warning' size='lg' className='flex-shrink-0' />
					{`Note: The {{if-else}} condition you see is used to control dynamic content. This text won’t be visible to your end users, so please avoid editing it to keep the logic working correctly.`}
				</Alert>
			</SubHeader>

			<Page container='fluid'>
				<Card stretch className='p-2 pb-0 rounded-4'>
					<EmailEditor
						ref={emailEditorRef}
						onLoad={onLoad}
						options={{
							version: 'latest',
							projectId: 267954,
							displayMode: 'email',
							appearance: {
								theme: 'modern_light',
							},
							// Pass the custom JS as a string in an array
							customJS: [EXTERNAL_LINKS.EMAIL_EDITOR.UNLAYER_CUSTOM_TOOL_EXAMPLE],
							mergeTags,
						}}
					/>
					<CardFooter className='p-0 px-1'>
						<CardFooterRight>
							<Button
								color='primary'
								onClick={saveDesign}
								className='me-2'
								isDisable={!hasPermission('emails', ['create', 'edit'], true)}>
								{isLoading && <Spinner isSmall inButton />}
								Save
							</Button>
						</CardFooterRight>
					</CardFooter>
				</Card>
				<SectionSelectionPopup
					isOpen={isPopupOpen}
					onClose={() => setIsPopupOpen(false)}
					onSelectSection={handleSectionSelect}
				/>
			</Page>
		</PageWrapper>
	);
};

export default Id;
