import React, { FC, memo, ReactNode } from 'react';
import PropTypes from 'prop-types';
import Avatar, { AvatarGroup } from '../../components/Avatar';

interface ICommonAvatarTeamProps {
	children: ReactNode;
	isAlignmentEnd?: boolean;
	kind?: string;
	users?: any;
}
const CommonAvatarTeam: FC<ICommonAvatarTeamProps> = ({
	children,
	isAlignmentEnd,
	kind,
	users,
}) => {
	let avatarGroup = null;

	if (kind === 'Queued' || kind === 'History') {
		avatarGroup = (
			<AvatarGroup>
				{users.map((item: any) => (
					<Avatar
						key={item.user_details.uuid} // Assuming uuid is unique
						rounded='circle'
						src={
							item.user_details.is_avatar
								? `${process.env.NEXT_PUBLIC_MEDIA_URL}/webapp_assets/assets/avatar/smiling_face_with_sunglasses.gif`
								: item.user_details.profile_image
						}
						userName={`${item.user_details.nickname}`}
						size={32}
					/>
				))}
			</AvatarGroup>
		);
	}

	return (
		<>
			{children && !isAlignmentEnd && <span className='me-3'>{children}</span>}
			{avatarGroup}
			{children && isAlignmentEnd && <span>{children}</span>}
		</>
	);
};

CommonAvatarTeam.propTypes = {
	children: PropTypes.node,
	isAlignmentEnd: PropTypes.bool,
	kind: PropTypes.string,
	// eslint-disable-next-line react/forbid-prop-types
	users: PropTypes.array,
};

CommonAvatarTeam.defaultProps = {
	children: undefined,
	isAlignmentEnd: false,
	kind: '',
	users: [],
};

export default memo(CommonAvatarTeam);
