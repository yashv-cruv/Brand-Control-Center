import { useCallback, useEffect, useRef, useState } from 'react';
import Spinner from '@components/bootstrap/Spinner';
import { getEeStatusAPI } from '@lib/api/engageEngine';
import { ImportStatusData } from '@common/partial/EngageEngine/type';
import Personalization from '@assets/img/personalization.png';
import ImportStatusAlertMessages from '@common/partial/Engage/Activity/ImportStatusAlertMessages';
import CurateCommunityView from './CommunityContainer';
import { useCurateActivity } from '../../Context/Activity';

const ListView = ({ isFetching = false }: { isFetching?: boolean }) => {
	const isFetchStart = useRef(false);
	const { communities, filterConfig } = useCurateActivity();

	const [importStatusData, setImportStatusData] = useState<ImportStatusData>(
		{} as ImportStatusData,
	);

	const fetchImportStatus = useCallback(async () => {
		// If already fetching, exit early
		if (isFetchStart.current) return;

		isFetchStart.current = true;
		try {
			const res = await getEeStatusAPI();
			if (res.code === 200) {
				setImportStatusData(res.data);
			}
		} catch (err) {
			console.error('Failed to fetch import status', err);
		} finally {
			isFetchStart.current = false;
		}
	}, []);

	useEffect(() => {
		fetchImportStatus();
	}, [fetchImportStatus]);

	if (isFetching) {
		return (
			<div className='d-flex align-items-center justify-content-center h-100 w-100'>
				<Spinner color='info' />
			</div>
		);
	}

	if (communities.length === 0)
		return (
			<div className='h-100'>
				{filterConfig?.statusFilter === 'processing' && (
					<ImportStatusAlertMessages importStatusData={importStatusData} />
				)}

				<div className='d-flex align-items-center justify-content-center p-3 bg-gray-100 flex-column h-100'>
					<div className='bg-gray-100 rounded-1 text-center'>
						<img
							src={Personalization}
							alt='Personalization'
							className='w-100'
							style={{ maxWidth: '800px', margin: '0 auto' }}
						/>
					</div>
					<h5 className='text-gray-900 fw-bold mt-4 text-center'>
						Feed Curation and Personalization
					</h5>
					<p
						className='text-gray-900 text-center'
						style={{ maxWidth: '500px', margin: '0 auto' }}>
						Our AI curates branded videos using categories, topics, and keywords, while
						community interactions and user-selected interests personalize the feed.
					</p>
				</div>
			</div>
		);

	return <CurateCommunityView importStatusData={importStatusData} />;
};

export default ListView;
