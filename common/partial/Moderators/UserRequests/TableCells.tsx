import Icon from '@components/icon/Icon';
import Link from 'next/link';

/*
	1 : Creator
	2 : Community Member
	3 : Group Member
*/
interface RequestCellProps {
	requestType: number;
	requestedBy: string;
	brand?: { name: string; share_url: string };
	community?: { name: string; share_url: string };
	group?: { name: string; share_url: string };
}

interface BadgeConfig {
	text: string;
	iconName: string;
	styling: {
		bgColor: string;
		textColor: string;
	};
}

export const RequestDisplayCell = ({
	requestType,
	requestedBy,
	brand,
	community,
	group,
}: RequestCellProps) => {
	const getRequestMessage = (): JSX.Element | string => {
		const userLink = <span className='fw-medium'>{requestedBy}</span>;
		const brandLink = brand && (
			<Link className='text-decoration-none' href={brand?.share_url} target='_blank'>
				{brand.name}
			</Link>
		);
		const groupLink = group && (
			<Link className='text-decoration-none' href={group.share_url} target='_blank'>
				{group.name}
			</Link>
		);
		const communityLink = community && (
			<Link className='text-decoration-none' href={community.share_url} target='_blank'>
				{community?.name}
			</Link>
		);

		switch (requestType) {
			case 1:
				return (
					<>
						{userLink} requested to be a creator for {brandLink}
					</>
				);

			case 2:
				return (
					<>
						{userLink} requested to be a community member for {communityLink}
					</>
				);

			case 3:
				return (
					<>
						{userLink} requested to be a group member for {groupLink} of {communityLink}{' '}
						community
					</>
				);

			default:
				return '';
		}
	};

	return <span>{getRequestMessage()}</span>;
};

const badgeConfigurations: Record<number, BadgeConfig> = {
	1: {
		text: 'Creator',
		iconName: 'Group',
		styling: { bgColor: '#F0EFFB', textColor: '#6C5DD3' },
	},
	2: {
		text: 'Community Member',
		iconName: 'Group',
		styling: { bgColor: '#EDF0FF', textColor: '#4D69FA' },
	},
	3: {
		text: 'Group Member',
		iconName: 'Group',
		styling: { bgColor: '#EDF0FF', textColor: '#4D69FA' },
	},
};

export const RenderBadge = ({ type }: { type: number }) => {
	const config = badgeConfigurations[type];
	if (!config) return null;

	const badgeStyle = {
		borderRadius: '4px',
		padding: '4px 8px',
		backgroundColor: config.styling.bgColor,
		color: config.styling.textColor,
	};

	return (
		<span className='text-nowrap' style={badgeStyle}>
			<Icon icon={config.iconName} size='lg' className='me-2' />
			{config.text}
		</span>
	);
};
