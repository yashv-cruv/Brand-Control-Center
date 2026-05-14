import { FormikProps } from 'formik';
import React, { ReactNode } from 'react';
import { TFormFieldConfig, TPushServiceProvider } from './types';
import { formFieldsConfig } from './config';
import RenderFormField from './RenderFormField';

interface IPushServiceProvidersForm {
	serviceProvider: TPushServiceProvider;
	formik: FormikProps<{ [key: string]: any }>;
	header?: ReactNode;
	isInDrawer?: boolean;
}

const PushServiceProvidersForm = ({
	serviceProvider,
	formik,
	header,
	isInDrawer = false,
}: IPushServiceProvidersForm) => {
	return (
		<div className='row g-4'>
			{/* Render title element */}
			{header && header}

			{formFieldsConfig.push[serviceProvider].map((config) => {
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

export default PushServiceProvidersForm;
