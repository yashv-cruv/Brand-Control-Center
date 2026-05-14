import { FC, useState } from 'react';
import Image from 'next/image';
import { useFormik } from 'formik';
import { TABS_SDK } from '@common/data/onBoardSteps';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import CopyToClipboard from '../../../../components/CopyToClipboard';

interface IMobileSDK {
	onStepCompleted: (step: string, grp: string) => void;
	onSuccessStep: () => Promise<void>;
}

const MobileSDK: FC<IMobileSDK> = ({ onStepCompleted, onSuccessStep }) => {
	const { brand } = useOptionsStore();

	const [activeTab, setActiveTab] = useState<string>('TAB_2');
	const PROD_API_KEY = brand?.api_key; // set api key for production
	const QA_API_KEY = brand?.test_api_key; // set api key for QA
	const SDK_URL = process.env.NEXT_PUBLIC_GEN_SDK;

	const [accordionOpen, setAccordionOpen] = useState<string | null>('android');

	const accordionToggle = (id: string | null) => {
		setAccordionOpen(id);
	};

	const formik = useFormik({
		initialValues: {
			environment: 'prod',
		},
		validateOnChange: true,
		onSubmit: () => {},
	});

	const sdkCodes = [
		{
			tabID: 'TAB_1',
			type: 'simple',
			code: `<div id="gen-sdk" class="gen-sdk-class" style="max-width: 1080px; height: 720px; display: flex"></div>
			<script type="module" src='${SDK_URL}'></script>
			<script>
				// Callback function that can be used to initiate the SDK
				window.onGenuinReady = (genuin) => {
					genuin.initialize({
						api_key: '${formik.values.environment === 'prod' ? PROD_API_KEY : QA_API_KEY}',
					});
				};
			</script>`,
			link: 'web_sdk',
		},
		{
			tabID: 'TAB_2',
			type: 'simple',
			code: `GenuinSDK.shared.initialize(apiKey: "${
				formik.values.environment === 'prod' ? PROD_API_KEY : QA_API_KEY
			}")`,
			link: 'ios_sdk',
		},
		{
			tabID: 'TAB_3',
			type: 'simple',
			code: `GenuinSDK.initSDK(context, '${
				formik.values.environment === 'prod' ? PROD_API_KEY : QA_API_KEY
			}')`,
			link: 'android_sdk',
		},
		{
			tabID: 'TAB_4',
			type: 'simple',
			code: `
import React from "react";
import Feed from "genuin-react-native";

export default function App() {
	return <Feed apiKey="${formik.values.environment === 'prod' ? PROD_API_KEY : QA_API_KEY}" />;
}`,
			link: 'react_native_sdk',
		},
		{
			tabID: 'TAB_5',
			link: 'flutter_sdk',
			type: 'nested',
			code: [
				{
					id: 'android',
					title: 'Android',
					code: `
					import android.content.Intent
import android.os.Bundle
import com.begenuin.genuin_sdk.GenuinSdkPlugin
import io.flutter.embedding.android.FlutterFragmentActivity

// Here we need to use FlutterFragmentActivity instead of FlutterActivity
class MainActivity : FlutterFragmentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        GenuinSdkPlugin.initSDK(this@MainActivity, "${
			formik.values.environment === 'prod' ? PROD_API_KEY : QA_API_KEY
		}")
    }
}
				`,
				},
				{
					id: 'ios',
					title: 'iOS',
					code: `
				import Flutter
import UIKit
import genuin_sdk

@main
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    GenuinSdkPlugin.initialize(apiKey: "${
		formik.values.environment === 'prod' ? PROD_API_KEY : QA_API_KEY
	}", loaderName: "YOUR_LOTTIE_LOADER_NAME")
    //We are using lottie animation for our loader. You can put your custom lottie animation loader in your app's resources. update the "YOUR_LOTTIE_LOADER_NAME" with your loader name while initialize sdk.

      GeneratedPluginRegistrant.register(with: self)
      //UINavigationController is required for the redirection purpose in native component
      if let flutterViewController: FlutterViewController = window?.rootViewController as? FlutterViewController {
          let navigationController = UINavigationController(rootViewController: flutterViewController)
          navigationController.setNavigationBarHidden(true, animated: false)
          window?.rootViewController = navigationController
          window?.makeKeyAndVisible()
      }
      return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}`,
				},
			],
		},
	];

	// useEffect(() => {
	// 	getBrandSDKIntegrationAPI()
	// 		.then((res) => {
	// 			if (res.code === 200) {
	// 				setApiKeys({ prod: res?.data?.api_key, qa: res?.data?.test_api_key });
	// 			}
	// 		})
	// 		.catch((err) => {
	// 			console.log('Error in get SDK Integration v2 api::', err);
	// 		});
	// }, []);

	return (
		<Card stretch className='mb-0'>
			{/* Card Header */}
			<CardHeader className='pb-0'>
				<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
					<Icon
						icon='IntegrationInstructions'
						color='primary'
						size='3x'
						className='fs-1'
					/>
					<div>
						<p className='small text-gray-600 fw-lighter mb-2'>Step 4 of 4</p>
						<h4 className='fw-semibold text-gray-900'>
							Integrate SDK into your web and app
						</h4>
						<p className='mb-0 fw-lighter text-gray-700'>
							This will help your customers join, collaborate, and interact directly
							within your brand's environment.
						</p>
					</div>
				</div>
			</CardHeader>

			{/* Card Body */}
			<CardBody isScrollable>
				{/* Select Environment */}
				<div className='row mt-2 mb-4'>
					<div className='col-12'>
						<FormGroup>
							<ChecksGroup isInline className='d-flex gap-3'>
								<div className='traffic-box sdk'>
									<Checks
										className='fs-5'
										type='radio'
										id='trafficOne'
										label='Live Environment'
										name='environment'
										value='prod'
										onChange={formik.handleChange}
										checked={formik.values.environment}
									/>
								</div>
								<div className='traffic-box sdk'>
									<Checks
										className='fs-5'
										type='radio'
										id='trafficTwo'
										label='QA Environment'
										name='environment'
										value='qa'
										onChange={formik.handleChange}
										checked={formik.values.environment}
									/>
								</div>
							</ChecksGroup>
						</FormGroup>
					</div>
				</div>

				{/* Tab Buttons */}
				<div className='d-flex overflow-y-scroll gap-2 border-bottom mb-3 sdk-tabs'>
					{TABS_SDK.filter((tab) => tab.tabID !== 'TAB_1' && tab.tabID !== 'TAB_6').map(
						(tab) => (
							<Button
								key={tab.tabID}
								className={`text-primary p-3 rounded-0 d-flex align-items-center ${
									activeTab === tab.tabID ? 'active' : ''
								}`}
								onClick={() => setActiveTab(tab.tabID)}>
								<Image src={tab.icon} alt={tab.id} width={24} height={24} />
								{tab.title}
							</Button>
						),
					)}
				</div>

				{/* Render Active Tab Content */}
				<div className='row'>
					{sdkCodes.map(({ tabID, code, link, type }) => {
						if (activeTab === tabID && type === 'simple') {
							return <CopyToClipboard key={tabID} code={code} link={link} />;
						}

						if (activeTab === tabID && Array.isArray(code) && type === 'nested') {
							return (
								<div key={tabID}>
									{code.map((item, index) => (
										<div key={item.id || index}>
											{/* Accordion Header */}
											<div
												className='align-items-center cursor-pointer d-flex justify-content-between margin-bottom-12 margin-top-12 user-select-none'
												role='button'
												tabIndex={0}
												onClick={() =>
													accordionToggle(
														item.id === accordionOpen ? null : item.id,
													)
												}
												onKeyDown={(e) => {
													if (e.key === 'Enter' || e.key === ' ') {
														accordionToggle(
															item.id === accordionOpen
																? null
																: item.id,
														);
													}
												}}>
												<div className='d-flex flex-column'>
													<span className='m-0 fs-14px fw-semibold'>
														{item.title}
													</span>
												</div>
												<Icon
													className='text-gray-600 w-24px h-24px flex-shrink-0'
													icon={
														accordionOpen === item.id
															? 'KeyboardArrowUp'
															: 'KeyboardArrowDown'
													}
												/>
											</div>

											{/* Accordion Content */}
											{accordionOpen === item.id && (
												<CopyToClipboard
													key={item.id}
													code={item.code}
													link={link}
												/>
											)}

											{/* Divider */}
											{index < code.length - 1 && (
												<div className='border-bottom' />
											)}
										</div>
									))}
								</div>
							);
						}
						return null;
					})}
				</div>
			</CardBody>

			{/* Card Footer */}
			<div className='px-4'>
				<hr className='my-0 text-gray-300 opacity-50' />
			</div>
			<CardFooter className='min-h-auto'>
				<CardFooterRight>
					{/* Continue Button */}
					<Button
						type='submit'
						color='primary'
						className='px-4'
						isDisable={!hasPermission('sdk_integration', ['create', 'edit'])}
						onClick={async () => {
							await onSuccessStep();
							onStepCompleted('TAB_ADD_COMMUNITY_BUILDERS', 'ADD_USERS');
						}}>
						Continue
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default MobileSDK;
