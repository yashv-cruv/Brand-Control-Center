import React, { useEffect, useMemo, useState } from 'react';
import { getBrandAssetsAPI } from '@lib/api/v2/brand';
import { getVariableMap, replaceMediaUrl, replaceVariablesInString } from '@components/email/utils';
import Spinner from '@components/bootstrap/Spinner';
import { getEmailTemplateDetail } from '@lib/api/emailCommunication';
import { workflowEvents } from './NotificationTemplate/helpers';

interface LiveEmailPreviewProps {
	workflowName: (typeof workflowEvents)[number];
}

type TBrandAssets = {
	brand_web_logo: string;
	brand_colors: { primary: { primary: string; primary_100: string; primary_200: string } };
};

const LiveEmailPreview: React.FC<LiveEmailPreviewProps> = ({ workflowName }) => {
	const [brandAssets, setBrandAssets] = useState<TBrandAssets | null>(null);
	const [emailTemplateHtml, setEmailTemplateHtml] = useState<string | null>(null);

	useEffect(() => {
		const fetchBrandAssets = async () => {
			try {
				const { code, data } = await getBrandAssetsAPI();
				if (code === 200) {
					setBrandAssets(data);
				}
			} catch (err) {
				console.error('Error in Brand Asset API::', err);
			}
		};

		const fetchEmailTemplate = async () => {
			if (!workflowName) return;
			try {
				const { code, data } = await getEmailTemplateDetail({
					workflow_name: workflowName,
				});
				if (code === 200) {
					setEmailTemplateHtml(data.template.body);
				} else {
					setEmailTemplateHtml(null);
				}
			} catch (error) {
				setEmailTemplateHtml(null);
			}
		};

		fetchEmailTemplate();
		fetchBrandAssets();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Create a memoized variable map for the current workflow
	const variableMap = useMemo(() => {
		if (!brandAssets) return {};
		return getVariableMap(workflowName, brandAssets);
	}, [workflowName, brandAssets]);

	const renderedTemplate = useMemo(() => {
		if (Object.keys(variableMap).length === 0 || !emailTemplateHtml) {
			return null;
		}

		let result = replaceVariablesInString(emailTemplateHtml, variableMap);
		result = replaceMediaUrl(result);
		return result;
	}, [emailTemplateHtml, variableMap]);

	if (!brandAssets?.brand_colors || !renderedTemplate) {
		return <Spinner color='primary' />;
	}

	return <div dangerouslySetInnerHTML={{ __html: renderedTemplate }} />;
};

export default LiveEmailPreview;
