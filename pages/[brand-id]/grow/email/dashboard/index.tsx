import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { useEffect, useRef, useState, useMemo } from 'react';
import Card, { CardFooter, CardFooterRight } from '@components/bootstrap/Card';
import EmailEditor, { EditorRef, EmailEditorProps } from 'react-email-editor';
import Button from '@components/bootstrap/Button';
import SectionSelectionPopup, { Section } from '@components/email/SectionSelectionPopup';
import {
	restoreVariablesInDesign,
	restoreVariablesInString,
	replaceVariablesInObject,
	getVariableMap,
	getReverseVariableMap,
} from '@components/email/utils';
import { getBrandAssetsAPI } from '@lib/api/v2/brand';
import Spinner from '@components/bootstrap/Spinner';
import EmailSubheader from '../../../../_layout/_subheaders/EmailSubheader';
import { dashboardPagesMenu } from '../../../../../menu';
import sample from '../../../../../common/data/added-as-group-member_47.json';

type TBrandAssets = {
	brand_web_logo: string;
	brand_colors: { primary: { primary: string; primary_100: string; primary_200: string } };
};

const Index: NextPage = () => {
	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const emailEditorRef = useRef<EditorRef | null>(null);
	const [brandAssets, setBrandAssets] = useState<TBrandAssets | null>(null);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setLoading(true);
		getBrandAssetsAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					setBrandAssets(data);
				}
			})
			.catch((err: any) => {
				console.log('Error in Brand Asset API::', err);
			})
			.finally(() => setLoading(false));
	}, []);

	// Workflow name for the current template
	const workflowName = 'added-as-group-member';

	// Create a memoized variable map for the current workflow
	const variableMap = useMemo(() => {
		if (!brandAssets) return {};
		return getVariableMap(workflowName, brandAssets);
	}, [workflowName, brandAssets]);

	// Create a memoized reverse variable map
	const reverseVariableMap = useMemo(() => {
		if (!brandAssets?.brand_colors?.primary?.primary_200) return {};
		return getReverseVariableMap(variableMap, brandAssets);
	}, [brandAssets, variableMap]);

	// Prepare design by replacing variables
	const prepareDesignWithVariables = (design: any): any => {
		return replaceVariablesInObject(design, variableMap);
	};

	const saveDesign = () => {
		const unlayer = emailEditorRef.current?.editor;

		// First get the design JSON
		unlayer?.saveDesign((design: any) => {
			// Restore variables in the design before saving
			const designWithVariables = restoreVariablesInDesign(design, reverseVariableMap);
			console.log('Original design:', design);
			console.log('Design with restored variables:', designWithVariables);

			// Now also get the HTML
			unlayer?.exportHtml((htmlData: { html: any }) => {
				const { html } = htmlData;

				// Restore variables in the HTML content as well
				const htmlWithVariables = restoreVariablesInString(html, reverseVariableMap);

				// Log both the JSON and HTML with variables restored
				console.log('saveDesign - JSON:', JSON.stringify(designWithVariables));
				console.log('saveDesign - HTML with variables:', htmlWithVariables);
				// console.log('saveDesign - Original HTML:', html);

				alert(
					'Design JSON and HTML (with variables restored) have been logged in your developer console.',
				);
			});
		});
	};

	const addDefaultSection = () => {
		const unlayer = emailEditorRef.current?.editor;
		if (unlayer) {
			// First get the current design
			unlayer.saveDesign((design: any) => {
				// Add a new row to the existing design
				const newRow = {
					cells: [1],
					columns: [
						{
							contents: [
								{
									type: 'html',
									values: {
										html: '\n<!DOCTYPE html>\n<html>\n<head>\n    <style>\n        body {\n            margin: 0;\n            padding: 0;\n            font-family: Helvetica, Arial, sans-serif;\n        }\n        .container {\n            width: 100%;\n            max-width: 600px;\n          \tmargin: 0 auto;\n\t\t\tpadding: 0px;\n\n        }\n        .red-banner {\n            background-color: #FFFFFF;\n            height: 50px;\n            width: 100%;\n        }\n        .content-card {\n            background-color: #ffffff;\n            border-radius: 16px;\n            margin: 0px;\n            padding: 20px;\n            display: flex;\n            position: relative;\n            overflow: hidden;\n            border: 1px solid #DEE2E6\n        }\n        .left-content {\n            width: 60%;\n            z-index: 2;\n        }\n        .profile-info {\n            display: flex;\n            align-items: center;\n            margin-bottom: 15px;\n        }\n        .profile-logo {\n            width: 40px;\n            height: 40px;\n            border-radius: 50%;\n            margin-right: 10px;\n        }\n        .profile-name {\n            font-weight: bold;\n            font-size: 16px;\n        }\n        .profile-handle {\n            color: #666;\n            font-size: 14px;\n        }\n        .main-title {\n            font-size: 28px;\n            font-weight: bold;\n            margin-bottom: 5px;\n        }\n        .subtitle {\n            color: #666;\n            font-size: 18px;\n            margin-bottom: 20px;\n        }\n        .cta-button {\n            background-color: #FF2B06;\n            color: white;\n            padding: 10px 20px;\n            border-radius: 25px;\n            text-decoration: none;\n            font-weight: bold;\n            display: inline-block;\n        }\n        .right-content {\n            position: absolute;\n            right: 0;\n            top: 0;\n            width: 30%;\n            height: 100%;\n        }\n        .pink-background {\n            background-color: #FFD6D6;\n            width: 100%;\n            height: 100%;\n            position: absolute;\n            right: 0;\n            top: 0;\n            border-top-right-radius: 16px;\n            border-bottom-right-radius: 16px;\n        }\n        .large-logo {\n            position: absolute;\n            width: 150px;\n            height: 150px;\n            top: 50%;\n            right: 50px;\n            transform: translateY(-50%);\n            z-index: 1;\n        }\n        .badge {\n            background-color: #FF2B06;\n            color: white;\n            font-size: 12px;\n            padding: 2px 6px;\n            border-radius: 4px;\n            position: absolute;\n            top: 10px;\n            right: 20px;\n            z-index: 3;\n        }\n    </style>\n</head>\n<body>\n    <div>\n        <div class="content-card">\n            <div class="left-content">\n                <div class="profile-info">\n                    <img class="profile-logo" src="https://s3-alpha-sig.figma.com/img/fad1/b895/f74ea12c851f6f3339365e9d3a57fc64?Expires=1742169600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=QCe5HxuWS8RCbrGeB6S1jfx6cQ~PeOMGBd7WlCD0V96WdLz2pV0SAhKqPKEt5U7zb69r1CgXe32FqqE2urri-XsPXKsVXSwdzvRicC05~FcS-tNNQZ3w5H1edeKbCeG226TBGw-0jsRrXo1yAzo3G4N079IjPIm-pcnnk3rbBDF0QBlVaXWXLouVZwWY4EWrlSKCm6ji19QEwr0aX6ahWOmkJRDVSq19s0fgIMJ3BIFDd9UjrDmXSu2BRAIeSn20vHNFGFRjt2lQLZlyApEUg-1ejMoDYRI6cFUQ1hpKIIhkQec3UN0LfAoz~rhmJ37-Y3tb0BsmQc541osHf2xxpw__" alt="TED Logo">\n                    <div>\n                        <div class="profile-name">TED</div>\n                        <div class="profile-handle">@ted</div>\n                    </div>\n                </div>\n                <h1 class="main-title">TED English</h1>\n                <div class="subtitle">TED ideas — in English!</div>\n                <a href="#" class="cta-button">View Community</a>\n            </div>\n            <div class="right-content">\n                <div class="pink-background"></div>\n                <img class="large-logo" src="https://s3-alpha-sig.figma.com/img/fad1/b895/f74ea12c851f6f3339365e9d3a57fc64?Expires=1742169600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=QCe5HxuWS8RCbrGeB6S1jfx6cQ~PeOMGBd7WlCD0V96WdLz2pV0SAhKqPKEt5U7zb69r1CgXe32FqqE2urri-XsPXKsVXSwdzvRicC05~FcS-tNNQZ3w5H1edeKbCeG226TBGw-0jsRrXo1yAzo3G4N079IjPIm-pcnnk3rbBDF0QBlVaXWXLouVZwWY4EWrlSKCm6ji19QEwr0aX6ahWOmkJRDVSq19s0fgIMJ3BIFDd9UjrDmXSu2BRAIeSn20vHNFGFRjt2lQLZlyApEUg-1ejMoDYRI6cFUQ1hpKIIhkQec3UN0LfAoz~rhmJ37-Y3tb0BsmQc541osHf2xxpw__" alt="TED Logo Large">\n            </div>\n          \n        </div>\n    </div>\n</body>\n</html>',
									},
								},
							],
							values: {
								_meta: {
									htmlID: `u_column_${Date.now()}`,
									htmlClassNames: `u_column`,
								},
								backgroundColor: '#ffffff',
								padding: '20px',
								border: {},
								borderRadius: '0px',
							},
						},
					],
					values: {
						_meta: {
							htmlID: `u_row_${Date.now()}`,
							htmlClassNames: `u_row`,
						},
						backgroundColor: '',
						padding: '0px',
						border: {},
						borderRadius: '0px',
					},
				};

				// Add the new row to the design
				design.body.rows.push(newRow);
				console.log('design', design);
				// Load the updated design
				unlayer.loadDesign(design);
			});
		}
	};

	const handleSectionSelect = (section: Section) => {
		const unlayer = emailEditorRef.current?.editor;
		if (unlayer) {
			// First get the current design
			unlayer.saveDesign((design: any) => {
				// Add the selected section to the existing design
				design.body.rows.push(section.design);
				// Load the updated design
				unlayer.loadDesign(design);
			});
		}
	};

	const addNewSection = () => {
		setIsPopupOpen(true);
	};

	const exportHtml = () => {
		const unlayer = emailEditorRef.current?.editor;

		unlayer?.exportHtml((data: { design: any; html: any }) => {
			const { design, html } = data;

			// For HTML export, you might want to keep the variables replaced
			// But you can also restore them if needed
			const designWithVariables = restoreVariablesInDesign(design, reverseVariableMap);

			console.log('exportHtml - design with variables:', designWithVariables);
			console.log('exportHtml - html:', html);
			alert('Output HTML has been logged in your developer console.');
		});
	};

	const onDesignLoad = () => {
		// console.log('onDesignLoad', data);
	};

	const onLoad: EmailEditorProps['onLoad'] = (unlayer) => {
		console.log('onLoad', unlayer);
		unlayer.addEventListener('design:loaded', onDesignLoad);

		// Prepare the design by replacing all variables before loading
		const preparedDesign = prepareDesignWithVariables(sample);
		console.log('Original design:', sample);
		console.log('Design with replaced variables:', preparedDesign);

		// Load the prepared design
		unlayer.loadDesign(preparedDesign);
	};

	const onReady: EmailEditorProps['onReady'] = (unlayer) => {
		console.log('onReady', unlayer);
	};

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.emailEditor.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='Email Editor' key='desc' />
			</Head>
			<EmailSubheader activeTab='dashboard' />

			<Page container='fluid'>
				{loading ? (
					<Card
						stretch
						className='p-2 pb-0 rounded-4 h-100 d-flex justify-content-center align-items-center'>
						<Spinner />
					</Card>
				) : (
					<>
						<Card stretch className='p-2 pb-0 rounded-4'>
							<EmailEditor
								ref={emailEditorRef}
								onLoad={onLoad}
								onReady={onReady}
								options={{
									version: 'latest',
									projectId: 267954,
									displayMode: 'email',
									appearance: {
										theme: 'modern_light',
									},
									// Pass the custom JS as a string in an array
									customJS: [
										'https://examples.unlayer.com/examples/custom-tool-data/custom.js',
									],

									mergeTags: {
										first_name: {
											name: 'First Name',
											value: '{{first_name}}',
										},
										price: {
											name: 'Last Name',
											value: '{{last_name}}',
										},
										products: {
											name: 'Products',
											rules: {
												repeat: {
													name: 'Repeat for Each Product',
													before: '{{#products}}',
													after: '{{/products}}',
												},
											},
										},
									},
								}}
							/>
							<CardFooter className='p-0 px-1'>
								<CardFooterRight>
									<Button
										color='primary'
										onClick={addNewSection}
										className='me-2'>
										Add Section
									</Button>
									<Button
										color='primary'
										onClick={addDefaultSection}
										className='me-2'>
										Add Default Section
									</Button>
									<Button color='primary' onClick={saveDesign} className='me-2'>
										Save
									</Button>
									<Button color='primary' onClick={exportHtml}>
										HTML
									</Button>
								</CardFooterRight>
							</CardFooter>
						</Card>
						<SectionSelectionPopup
							isOpen={isPopupOpen}
							onClose={() => setIsPopupOpen(false)}
							onSelectSection={handleSectionSelect}
						/>
					</>
				)}
			</Page>
		</PageWrapper>
	);
};

export default Index;
