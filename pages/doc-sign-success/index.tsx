import { useEffect } from 'react';
import Head from 'next/head';
import PageWrapper from '../../layout/PageWrapper/PageWrapper';
import Page from '../../layout/Page/Page';

const Login = () => {
	useEffect(() => {
		window.parent.postMessage('DOC Screen');
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	}, []);

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Agreement Signed Successfully</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>Agreement Signed Successfully</Page>
		</PageWrapper>
	);
};

export default Login;
