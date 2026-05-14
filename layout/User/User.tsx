import React, { useContext, useState } from 'react';
// import { useTranslation } from 'next-i18next';
import classNames from 'classnames';
import { useWindowSize } from 'react-use';
import Collapse from '@components/bootstrap/Collapse';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import UserPlaceholder from '@assets/images/user-placeholder.png';
import { logout } from '@common/auth';
import { NavigationLine } from '../Navigation/Navigation';
import ThemeContext from '../../context/themeContext';

const User = () => {
	const { width } = useWindowSize();
	const { user } = useOptionsStore();
	const { setAsideStatus } = useContext(ThemeContext);

	const [collapseStatus, setCollapseStatus] = useState<boolean>(false);

	// const { t } = useTranslation(['translation', 'menu']);

	return (
		<>
			<div
				className={classNames('user', { open: collapseStatus })}
				role='presentation'
				onClick={() => setCollapseStatus(!collapseStatus)}>
				<div className='user-avatar'>
					{!!user &&
						(process.env.NEXT_PUBLIC_SUPER_ADMINS.indexOf(user?.email) > 0 ? (
							<div className='rounded-circle d-flex justify-content-center align-items-center'>
								<Icon icon='CustomGenuin' size='2x' />
							</div>
						) : (
							// eslint-disable-next-line @next/next/no-img-element
							<img src={UserPlaceholder} alt='Avatar' width={128} height={128} />
						))}
				</div>

				<div className='user-info'>
					<div
						className='d-flex gap-1 align-items-center justify-content-between'
						style={{ maxWidth: '128px' }}>
						<span className='user-name text-truncate' title={user?.email}>
							{user?.email}
						</span>
						{user?.is_email_verified && (
							<Icon
								icon='Verified'
								size='md'
								className='flex-shrink-0'
								color='primary'
							/>
						)}
						{/* <div className='user-sub-title'>Admin</div> */}
					</div>
				</div>
			</div>

			<Collapse isOpen={collapseStatus} className='user-menu'>
				{/* <nav aria-label='aside-bottom-user-menu'>
					<div className='navigation'>
						<div
							role='presentation'
							className='navigation-item cursor-pointer'
							onClick={() => {
								setDarkModeStatus(!darkModeStatus);
								handleItem();
							}}>
							<span className='navigation-link navigation-link-pill'>
								<span className='navigation-link-info'>
									<Icon
										icon={darkModeStatus ? 'DarkMode' : 'LightMode'}
										color={darkModeStatus ? 'info' : 'warning'}
										className='navigation-icon'
									/>
									<span className='navigation-text'>
										{darkModeStatus ? t('menu:DarkMode') : t('menu:LightMode')}
									</span>
								</span>
							</span>
						</div>
					</div>
				</nav> */}
				<NavigationLine />
				<nav aria-label='aside-bottom-user-menu-2'>
					<div className='navigation'>
						<div
							role='presentation'
							className='navigation-item cursor-pointer'
							onClick={async () => {
								if (width < Number(process.env.REACT_APP_MOBILE_BREAKPOINT_SIZE)) {
									setAsideStatus(false);
								}
								logout();
							}}>
							<span className='navigation-link navigation-link-pill'>
								<span className='navigation-link-info'>
									<Icon icon='Logout' className='navigation-icon' />
									{/* commented below line to stop translate */}
									{/* <span className='navigation-text'>{t('menu:Logout')}</span> */}
									<span className='navigation-text'>Logout</span>
								</span>
							</span>
						</div>
					</div>
				</nav>
			</Collapse>
		</>
	);
};

export default User;
