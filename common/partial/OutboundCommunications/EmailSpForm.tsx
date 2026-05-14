import { FormikProps } from 'formik';
import React, { ReactNode } from 'react';
import { TEmailServiceProvider, TFormFieldConfig } from './types';
import { formFieldsConfig } from './config';
import RenderFormField from './RenderFormField';

interface IEmailServiceProvidersForm {
	serviceProvider: TEmailServiceProvider;
	formik: FormikProps<{ [key: string]: any }>;
	header?: ReactNode;
	isInDrawer?: boolean;
}

const EmailServiceProvidersForm = ({
	serviceProvider,
	formik,
	header,
	isInDrawer = false,
}: IEmailServiceProvidersForm) => {
	const fieldsConfig: TFormFieldConfig[] = formFieldsConfig.email[serviceProvider];

	return (
		<div className='row g-4'>
			{header && header}
			{fieldsConfig?.map((config) => {
				// Special handling for SendGrid to apply a different class for 'senderName'
				const isServiceProviderValid = ['SendGrid', 'Genuin', 'Mailgun'].includes(
					serviceProvider,
				);
				const isConfigIdValid = ['senderName', 'address', 'from_name'].includes(config.id);
				const className = isServiceProviderValid && isConfigIdValid ? 'col-12' : '';

				return (
					<RenderFormField
						key={config.id}
						formik={formik}
						config={config}
						className={className}
						isInDrawer={isInDrawer}
					/>
				);
			})}
		</div>
	);
};

export default EmailServiceProvidersForm;
