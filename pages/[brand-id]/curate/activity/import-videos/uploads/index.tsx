import React, { useEffect, useState } from 'react';
import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { generatePath } from '@hooks/useBrandRouter';
import Card from '@components/bootstrap/Card';
import { getUploadedVideosAPI } from '@lib/api/bulkuploads';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import MultipleFilesUpload from '@common/partial/Engage/ImportVideos/Uploads/FileUploader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import { dashboardPagesMenu } from '../../../../../../menu';

interface Props {
	communityId?: string;
	groupId?: string;
}

const Index: NextPage = ({ communityId, groupId }: Props) => {
	const { setCurrentTaskDetails, setCloudUploadedFiles } = useEeUploadStore();
	const [uploadedFiles, setUploadedFiles] = useState<any>([]);

	const getUploadedVideosList = () => {
		getUploadedVideosAPI()
			.then((data) => {
				if (data.code === 200) {
					if (data?.data?.files?.length > 0) {
						setCurrentTaskDetails(data.data.task_id, data.data.files[0].source);
						setCloudUploadedFiles(data.data.files);
					}
				}
			})
			.catch(() => setCloudUploadedFiles([]));
	};

	useEffect(() => {
		getUploadedVideosList();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.subMenu.upload.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>

			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.curate.subMenu.activity.text,
								to: generatePath(dashboardPagesMenu.curate.subMenu.activity.path),
							},
							{
								title: dashboardPagesMenu.curate.subMenu.importVideo.text,
								to: generatePath(
									dashboardPagesMenu.curate.subMenu.importVideo.path,
								),
							},
							{ title: dashboardPagesMenu.curate.subMenu.upload.text, to: '' },
						]}
					/>
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid'>
				<Card stretch className='rounded-1'>
					<MultipleFilesUpload
						uploadedFiles={uploadedFiles}
						maxFileSize={2} // Provided size count in GB
						onFileAdd={setUploadedFiles}
						updateUploadedList={getUploadedVideosList}
						communityId={communityId}
						groupId={groupId}
					/>
				</Card>
			</Page>
		</PageWrapper>
	);
};

// Fetch query params using getInitialProps
Index.getInitialProps = async (context: NextPageContext) => {
	const { query } = context;
	const communityId = Array.isArray(query.communityId)
		? query.communityId[0]
		: (query.communityId ?? '');
	const groupId = Array.isArray(query.groupId) ? query.groupId[0] : (query.groupId ?? '');

	return { communityId, groupId };
};

export default Index;
