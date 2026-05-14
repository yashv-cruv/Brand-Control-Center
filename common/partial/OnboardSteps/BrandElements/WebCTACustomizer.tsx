import React from 'react';
import { FormikProps } from 'formik';
import BothCTA from '@assets/images/both-cta.png';
import LoginCTA from '@assets/images/login-cta.png';
import GetAppCTA from '@assets/images/getapp-cta.png';
import CustomSelect from '@components/CustomSelect';
import { isReadOnlyField } from '@common/function/permissionUtils';

const WebCTACustomizer = ({ formik }: { formik: FormikProps<any> }) => {
	return (
		<div className='row my-3 justify-content-between'>
			<div className='col-6 d-flex align-items-start justify-content-center flex-column'>
				<div>
					<h5 className='fw-semibold text-gray-900'>Customize Your Web CTAs</h5>
					<p className='small text-gray-600'>
						Set options for users to download your app or log in to the web.
					</p>
				</div>
				<CustomSelect
					showSelected
					placeholder=''
					value={formik.values.web_cta}
					onChange={(value) => {
						formik.setFieldValue('web_cta', value);
					}}
					inputStyle={{ minWidth: '128px' }}
					options={[
						{ label: 'Both', value: 'both' },
						{ label: 'Get App', value: 'app' },
						{ label: 'Log in', value: 'login' },
					]}
					disabled={isReadOnlyField('brand_assets')}
				/>
			</div>
			<div className='col-6 d-flex align-items-center justify-content-end col-xl-5 mt-3 mt-xl-0'>
				{formik.values.web_cta === 'both' && (
					<img src={BothCTA} alt='Slogan' className='w-100' />
				)}
				{formik.values.web_cta === 'app' && (
					<img src={GetAppCTA} alt='Slogan' className='w-100' />
				)}
				{formik.values.web_cta === 'login' && (
					<img src={LoginCTA} alt='Slogan' className='w-100' />
				)}
			</div>
		</div>
	);
};

export default WebCTACustomizer;
