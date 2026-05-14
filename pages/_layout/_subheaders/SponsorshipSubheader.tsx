import React from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import { StatusBadge, type TStatusType } from '@common/partial/Sponsorship';
import { dashboardPagesMenu } from '../../../menu';

interface ISponsorshipSubheaderProps {
	sponsorshipId: string;
	source: 'id' | 'configuration' | 'content-priority' | 'review';
	status?: TStatusType;
}

const SponsorshipSubheader = ({ sponsorshipId, source, status }: ISponsorshipSubheaderProps) => {
	const router = useBrandRouter();
	const menu = dashboardPagesMenu.monetize.subMenu;

	const tabsConfig = {
		id: {
			items: [
				{ title: 'Sponsorship', path: menu.sponsorship.path },
				{ title: sponsorshipId, path: null },
			],
		},
		configuration: {
			items: [
				{ title: 'Sponsorship', path: menu.sponsorship.path },
				{ title: 'Configuration', path: null },
			],
		},
		'content-priority': {
			items: [
				{ title: 'Sponsorship', path: menu.sponsorship.path },
				{
					title: 'Configuration',
					path: `${menu.sponsorship.path}/${sponsorshipId}/configuration`,
				},
				{ title: 'Content Priority', path: null },
			],
		},
		review: {
			items: [
				{ title: 'Sponsorship', path: menu.sponsorship.path },
				{
					title: 'Configuration',
					path: `${menu.sponsorship.path}/${sponsorshipId}/configuration`,
				},
				{
					title: 'Content Priority',
					path: `${menu.sponsorship.path}/${sponsorshipId}/configuration/content-priority`,
				},
				{ title: 'Review', path: null },
			],
		},
	};

	const config = tabsConfig[source];
	const tabs = config.items.map((item) => ({
		title: item.title,
		to: item.path ? router.generatePath(item.path) : '',
	}));

	return (
		<SubHeader className='mt-3 rounded-1'>
			<SubHeaderLeft>
				<Breadcrumb list={tabs} divider='>' />
			</SubHeaderLeft>
			<SubHeaderRight>
				{sponsorshipId !== 'new' && status && <StatusBadge statusType={status} />}
			</SubHeaderRight>
		</SubHeader>
	);
};

export default SponsorshipSubheader;
