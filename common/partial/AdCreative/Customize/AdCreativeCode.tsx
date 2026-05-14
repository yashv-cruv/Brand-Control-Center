import React, { FC } from 'react';
import PropTypes from 'prop-types';
import CopyToClipboard from '@components/CopyToClipboard';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import { FormikProps } from 'formik';
import { CustomizeFormValues } from '@common/partial/AdCreative/type';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

interface IEmbedCode {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	formik?: FormikProps<CustomizeFormValues>;
	adCreativeId?: string;
}
const AdCreativeCode: FC<IEmbedCode> = ({ isOpen, setIsOpen, formik, adCreativeId }) => {
	const SDK_URL = process.env.NEXT_PUBLIC_OFFSITE_SDK;

	// @ts-ignore
	const [width, height] = formik?.values?.size.split('×').map(Number);

	const sdkCodes = [
		{
			tabID: 'TAB_1',
			code: `<html>
   <head>
     <script src=${EXTERNAL_LINKS.GOOGLE.ADS_EXIT_API}></script>
   </head>
   <body>
     <div class="gen-ext" data-tag-id="${adCreativeId}" style="width: ${width}px; height: ${height}px;"></div>
     <script src="${SDK_URL}" defer></script>
     <script>
       document.addEventListener('click', function (e) {
         if (e.target.closest('[data-cta="true"]')) {
           if (typeof ExitApi !== 'undefined' && ExitApi.exit) {
             ExitApi.exit();
           }
         }
       });

       var ctaHandler = function () {
         ExitApi.exit();
       };
     </script>
   </body>
 </html>`,
			link: 'web_sdk',
		},
	];

	return (
		<OffCanvas
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpen}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold text-gray-900'>
					Web Ad Creative Code
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				{sdkCodes.map(
					({ tabID, code }) => tabID && <CopyToClipboard key={tabID} code={code} />,
				)}
			</OffCanvasBody>
			<div className='py-3'>
				<Button
					type='button'
					color='primary'
					className='ms-3'
					onClick={() => setIsOpen(false)}>
					Close
				</Button>
			</div>
		</OffCanvas>
	);
};
AdCreativeCode.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};
export default AdCreativeCode;
