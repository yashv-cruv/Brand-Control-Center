import { FormikProps } from 'formik';
import React, { ReactNode } from 'react';
import { TFormFieldConfig, TSmsServiceProvider } from './types';
import { formFieldsConfig } from './config';
import RenderFormField from './RenderFormField';

interface ISmsServiceProvidersForm {
	serviceProvider: TSmsServiceProvider;
	formik: FormikProps<{ [key: string]: any }>;
	header?: ReactNode;
	isInDrawer?: boolean;
}

const SmsServiceProvidersForm = ({
	serviceProvider,
	formik,
	header,
	isInDrawer = false,
}: ISmsServiceProvidersForm) => {
	const fieldsConfig: TFormFieldConfig[] = formFieldsConfig.sms[serviceProvider];

	return (
		<div className='row g-4'>
			{header && header}
			{fieldsConfig?.map((config) => {
				return (
					<RenderFormField
						key={config.id}
						formik={formik}
						config={config as TFormFieldConfig}
						isInDrawer={isInDrawer}
					/>
				);
			})}
		</div>
	);
};

export default SmsServiceProvidersForm;
