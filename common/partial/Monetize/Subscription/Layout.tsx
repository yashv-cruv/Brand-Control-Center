import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Head from 'next/head';
// import { dashboardPagesMenu } from '../../../../menu';

const Layout = ({ children }: { children: React.ReactNode }) => {
	return (
		<PageWrapper isProtected>
			<Head>
				{/* <title>{dashboardPagesMenu.monetize.subMenu?.subscription.text}</title> */}
				<title>Subscription</title>
			</Head>
			<Page container='fluid'>{children}</Page>
		</PageWrapper>
	);
};

export default Layout;
