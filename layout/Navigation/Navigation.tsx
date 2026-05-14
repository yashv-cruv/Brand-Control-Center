import React, {
	FC,
	forwardRef,
	HTMLAttributes,
	ReactNode,
	useCallback,
	useContext,
	useRef,
	useState,
} from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { useWindowSize } from 'react-use';
import Link from 'next/link';
import { Manager, Popper, Reference } from 'react-popper';
import { useTranslation } from 'next-i18next';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Icon from '../../components/icon/Icon';
import ThemeContext from '../../context/themeContext';
import Collapse from '../../components/bootstrap/Collapse';
import useDarkMode from '../../hooks/useDarkMode';
import { TIcons } from '../../type/icons-type';
import useEventOutside from '../../hooks/useEventOutside';
import { pathRetouch } from '../../helpers/helpers';

interface IListProps extends HTMLAttributes<HTMLUListElement> {
	id?: string;
	children?: ReactNode;
	className?: string;
	ariaLabelledby?: string;
	parentId?: string;
	rootId?: string;
	horizontal?: boolean;
}
export const List = forwardRef<HTMLUListElement, IListProps>(
	({ id, children, className, ariaLabelledby, parentId, rootId, horizontal, ...props }, ref) => {
		return (
			<ul
				ref={ref}
				id={id}
				className={classNames('navigation', { 'navigation-menu': horizontal }, className)}
				aria-labelledby={ariaLabelledby}
				data-bs-parent={
					parentId === `${rootId}__${rootId}`
						? `#${rootId}`
						: (parentId && `#${parentId}`) || null
				}
				// eslint-disable-next-line react/jsx-props-no-spreading
				{...props}>
				{children}
			</ul>
		);
	},
);
List.displayName = 'List';
List.propTypes = {
	id: PropTypes.string,
	children: PropTypes.node,
	className: PropTypes.string,
	ariaLabelledby: PropTypes.string,
	parentId: PropTypes.string,
	rootId: PropTypes.string,
	horizontal: PropTypes.bool,
};
List.defaultProps = {
	id: undefined,
	children: null,
	className: undefined,
	ariaLabelledby: undefined,
	parentId: undefined,
	rootId: undefined,
	horizontal: false,
};

interface IItemProps {
	children?: ReactNode;
	to?: string;
	as?: string;
	title?: string;
	icon?: TIcons;
	id?: string;
	parentId?: string;
	rootId: string;
	isHorizontal?: boolean;
	notification?: boolean | string;
	isMore?: boolean;
	hide?: boolean;
	activeItem?: string;
	status?: string;
	trackId?: string;
	isDisabled?: boolean;
	setActiveItem?(...args: unknown[]): unknown;
	subMenu?: {
		[key: string]: {
			id?: string | number;
			text?: string;
			path?: string;
			icon?: TIcons;
			isDisable?: boolean;
		};
	} | null;
}
export const Item: FC<IItemProps> = ({
	children,
	to,
	as,
	title,
	icon,
	id,
	parentId,
	rootId,
	isHorizontal,
	notification,
	isMore,
	hide,
	subMenu,
	isDisabled,
	...props
}) => {
	const { darkModeStatus } = useDarkMode();
	const { width } = useWindowSize();
	const { setAsideStatus, setLeftMenuStatus, setRightMenuStatus } = useContext(ThemeContext);
	const { track } = useRudderEvents();
	const router = useBrandRouter();

	const ACTIVE = props.activeItem === id;

	const handleClick = () => {
		if (typeof props.setActiveItem !== 'undefined') {
			// eslint-disable-next-line @typescript-eslint/no-unused-expressions
			ACTIVE ? props.setActiveItem(null) : props.setActiveItem(id);
		}
	};

	const linkHandleClick = () => {
		// For Mobile Design
		if (width < Number(process.env.NEXT_PUBLIC_MOBILE_BREAKPOINT_SIZE)) setAsideStatus(false);
		setLeftMenuStatus(false);
		setRightMenuStatus(false);
		track(props?.trackId ?? '', {});
	};

	const ANCHOR_LINK_PATTERN = /^#/i;

	// For aside menu
	// const here = typeof to === 'string' && to !== '/' && router.pathname.includes(to);
	// // For top menu
	// // const match = to !== '/' && router.pathname === to;
	// const match = typeof to === 'string' && to !== '/' && router.pathname.includes(to);

	// const { t } = useTranslation('menu');

	// const LINK_CLASS = classNames('navigation-link', 'navigation-link-pill', {
	// 	collapsed: !!children && !isHorizontal,
	// 	active: isHorizontal ? match : here,
	// });

	// const splitMainPath = router.pathname.split('/')[1];
	// const getSubMenu = splitMainPath === id && subMenu;
	// const subMenuActivePath = router.pathname.split('/')[2];

	const routerPathname = router.getPathWithoutBrandId();

	const [, splitMainPath /* subMenuActivePath */] = routerPathname.split('/');
	const getSubMenu = splitMainPath === id && subMenu;

	const isHomeRoute = routerPathname === '/';

	// const here =
	// 	typeof to === 'string' &&
	// 	((to === '/' && isHomeRoute) || (to !== '/' && router.pathname.includes(to)));
	// const match =
	// 	typeof to === 'string' &&
	// 	((to === '/' && isHomeRoute) || (to !== '/' && router.pathname.includes(to)));

	const subMenuPaths =
		getSubMenu && Object?.keys.length > 0
			? Object.values(getSubMenu).map(({ path }) => `/${path}`)
			: [];
	const isSideMenus = rootId === 'aside-dashboard';

	/**
	 * Determines the active state of both the sidebar menu and header tabs.
	 * The `match` variable checks various conditions to decide whether the current route
	 * matches the target route (`to`), and whether any submenus are active.
	 */
	const match =
		typeof to === 'string' &&
		((to === '/' && isHomeRoute) || // Check if the route is the home route
			(to !== '/' && !isSideMenus && routerPathname.includes(to)) || // Check if the current path contains the target route
			(to !== '/' && isSideMenus && subMenuPaths.includes(routerPathname)) || // Check for header menus
			(to !== '/' && isSideMenus && to === splitMainPath) || // Check for No submenus their
			(getSubMenu && Object?.keys(getSubMenu)?.length > 0)); // Check if there are any submenus (for keep active to sidebar menu parent tab)
	// (getSubMenu && getSubMenu[subMenuActivePath]?.path) // Replaced with new submenu logic

	const { t } = useTranslation('menu');

	const LINK_CLASS = classNames('navigation-link', 'navigation-link-pill', {
		collapsed: !!children && !isHorizontal,
		active: match,
		'is-disable-item': isDisabled,
	});

	const INNER = (
		<>
			<span className='navigation-link-info'>
				{icon && <Icon className='navigation-icon' icon={icon} />}
				{title && <span className='navigation-text'>{t(title)}</span>}
				{props?.status && <span className='navigation-status'>{props?.status}</span>}
			</span>
			{(!!children || !!notification) && (
				<span className='navigation-link-extra'>
					{!!notification && (
						<Icon
							icon='Circle'
							className={classNames(
								'navigation-notification',
								{
									[`text-${notification}`]: typeof notification === 'string',
									'text-danger': typeof notification !== 'string',
								},
								'animate__animated animate__heartBeat animate__infinite animate__slower',
							)}
						/>
					)}
					{/* {!!children && <Icon className='navigation-arrow' icon='ChevronRight' />} */}
				</span>
			)}
		</>
	);

	const WITHOUT_CHILD =
		!children &&
		!hide &&
		((typeof to === 'string' && ANCHOR_LINK_PATTERN.test(to) && (
			<Link
				href={router.generatePath(pathRetouch(to))}
				className={LINK_CLASS}
				onClick={linkHandleClick}>
				{INNER}
			</Link>
		)) || (
			<Link
				href={router.generatePath(pathRetouch(to))}
				as={
					typeof as !== 'undefined'
						? router.generatePath(pathRetouch(as))
						: router.generatePath(pathRetouch(to))
				}
				className={classNames(LINK_CLASS)}
				onClick={linkHandleClick}>
				{INNER}
			</Link>
		));

	// Dropdown
	const dropdownRef = useRef(null);

	const dropdownButtonRef = useRef(null);
	const setButtonRef = useCallback((node: null, ref: (arg0: any) => any) => {
		dropdownButtonRef.current = node;
		return ref(node);
	}, []);

	const dropdownListRef = useRef(null);
	const setListRef = useCallback((node: null, ref: (arg0: any) => any) => {
		dropdownListRef.current = node;
		return ref(node);
	}, []);

	const [dropdownStatus, setDropdownStatus] = useState(false);

	const dropdownButtonHandleClick = () => {
		setDropdownStatus(!dropdownStatus);
	};

	// Clicking outside to close
	const closeMenu = useCallback(() => {
		setDropdownStatus(false);
	}, []);
	useEventOutside(dropdownRef, 'mousedown', closeMenu);
	useEventOutside(dropdownRef, 'touchstart', closeMenu);

	if (children) {
		// submenu && in header
		if (isHorizontal) {
			return (
				<Manager>
					<li
						ref={dropdownRef}
						className={classNames('navigation-item', 'dropdown', {
							'navigation-item-more': isMore,
						})}>
						<Reference>
							{({ ref }) => (
								<span
									// @ts-ignore
									ref={(node) => setButtonRef(node, ref)}
									id={`${rootId}__${id}--link`}
									className={LINK_CLASS}
									// data-bs-toggle='dropdown'
									// data-bs-target={`#${rootId}__${id}`}
									aria-expanded={dropdownStatus}
									aria-controls={`${rootId}__${id}`}
									role='button'
									tabIndex={-1}
									onClick={dropdownButtonHandleClick}
									onKeyDown={dropdownButtonHandleClick}>
									{INNER}
								</span>
							)}
						</Reference>
						{dropdownStatus && (
							<Popper
								placement='bottom-start'
								modifiers={[
									{
										name: 'flip',
										options: {
											fallbackPlacements: [`bottom-end`, `bottom-start`],
										},
									},
								]}>
								{({ ref, style, placement }) => (
									<List
										// @ts-ignore
										ref={(node) => setListRef(node, ref)}
										style={style}
										data-placement={placement}
										id={`${rootId}__${id}`}
										className={classNames(
											'dropdown-menu',
											{
												'dropdown-menu-dark': darkModeStatus,
											},
											'show',
										)}
										ariaLabelledby={`${rootId}__${id}--link`}
										rootId={rootId}
										parentId={`${rootId}__${parentId}`}
										onMouseLeave={() => setDropdownStatus(false)}>
										{children}
									</List>
								)}
							</Popper>
						)}
					</li>
				</Manager>
			);
		}
		// submenu && in aside
		return (
			<li className='navigation-item'>
				<span
					id={`${rootId}__${id}--link`}
					className={LINK_CLASS}
					// data-bs-toggle='collapse'
					// data-bs-target={`#${rootId}__${id}`}
					aria-expanded={ACTIVE}
					aria-controls={`${rootId}__${id}`}
					role='button'
					tabIndex={-1}
					onClick={handleClick}
					onKeyDown={handleClick}>
					{INNER}
				</span>
				<Collapse isOpen={ACTIVE} isChildClone>
					<List
						id={`${rootId}__${id}`}
						ariaLabelledby={`${rootId}__${id}--link`}
						rootId={rootId}
						parentId={`${rootId}__${parentId}`}
						onMouseLeave={closeMenu}>
						{children}
					</List>
				</Collapse>
			</li>
		);
	}
	// without submenu
	return <li className='navigation-item'>{WITHOUT_CHILD}</li>;
};
Item.propTypes = {
	children: PropTypes.node,
	to: PropTypes.string,
	title: PropTypes.string,
	icon: PropTypes.string,
	id: PropTypes.string,
	parentId: PropTypes.string,
	rootId: PropTypes.string.isRequired,
	isHorizontal: PropTypes.bool,
	notification: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
	isMore: PropTypes.bool,
	hide: PropTypes.bool,
};
Item.defaultProps = {
	children: null,
	to: undefined,
	title: undefined,
	icon: undefined,
	id: undefined,
	parentId: undefined,
	isHorizontal: false,
	notification: false,
	isMore: false,
	hide: false,
};

interface INavigationLineProps {
	className?: string;
}
export const NavigationLine: FC<INavigationLineProps> = ({ className }) => {
	return <hr className={classNames('navigation-line', className)} />;
};
NavigationLine.propTypes = {
	className: PropTypes.string,
};
NavigationLine.defaultProps = {
	className: undefined,
};

interface INavigationTitleProps extends HTMLAttributes<HTMLSpanElement> {
	className?: string;
	children: ReactNode;
}
export const NavigationTitle: FC<INavigationTitleProps> = ({ className, children, ...props }) => {
	return (
		<li className='navigation-item'>
			{/* eslint-disable-next-line react/jsx-props-no-spreading */}
			<span className={classNames('navigation-title', className)} {...props}>
				{children}
			</span>
		</li>
	);
};
NavigationTitle.propTypes = {
	children: PropTypes.node.isRequired,
	className: PropTypes.string,
};
NavigationTitle.defaultProps = {
	className: undefined,
};

interface INavigationProps {
	horizontal?: boolean;
	menu: {
		[key: string]: {
			id?: string | number;
			text?: string;
			path?: string;
			icon?: TIcons;
			isDisable?: boolean;
			status?: string;
			trackId?: string;
			subMenu?: {
				[key: string]: {
					id?: string | number;
					text?: string;
					path?: string;
					icon?: TIcons;
					isDisable?: boolean;
					trackId?: string;
				};
			} | null;
		};
	};
	id: string;
	disabledMenus?: string[];
}
const Navigation = forwardRef<HTMLElement, INavigationProps>(
	({ menu, horizontal, id, disabledMenus, ...props }, ref) => {
		const [activeItem, setActiveItem] = useState(undefined);
		const { t } = useTranslation('menu');

		// eslint-disable-next-line consistent-return
		function fillMenu(
			data:
				| {
						id?: string | number;
						text?: string;
						path?: string;
						icon?: TIcons;
						isDisable?: boolean;
						status?: 'WIP' | 'BETA';
						trackId?: string;
						subMenu?:
							| {
									id?: string | number;
									text?: string;
									path?: string;
									icon?: TIcons;
									isDisable?: boolean;
									trackId?: string;
							  }[]
							| undefined;
				  }[]
				| any,
			parentId: string,
			rootId: string,
			isHorizontal: boolean | undefined,
			isMore: boolean | undefined,
			forceDisabledMenus?: string[],
		) {
			if (data && typeof data !== 'object') return null;

			/**
			 * This below function added as a new option to hide submenus from the sidebar.
			 * When a sidebar menu item with a submenu is clicked,
			 * navigate to the path of the first submenu item.
			 */
			// const verifySubmenu = (key: string) => {
			// 	const { subMenu } = data[key];
			// 	if (subMenu != null && Object.keys(subMenu).length > 0) {
			// 		const firstKey = Object.keys(subMenu)[0];
			// 		return subMenu[firstKey];
			// 	}
			// 	return data[key];
			// };

			return Object.keys(data).map((key) => {
				const isDisabled = forceDisabledMenus?.includes(data[key].id);

				if (data[key].path) {
					return (
						<Item
							key={data[key].id}
							rootId={rootId}
							id={data[key].id}
							title={data[key].text}
							icon={data[key].icon}
							// to={verifySubmenu(key).path}
							to={data[key].path} // Commented above logic for default redirect on index page and then redirect to permitted page
							as={data[key].as}
							parentId={parentId}
							isHorizontal={isHorizontal}
							setActiveItem={setActiveItem}
							activeItem={activeItem}
							notification={data[key].notification}
							hide={data[key].hide}
							subMenu={data[key].subMenu}
							status={data[key].status}
							trackId={data[key].trackId}
							isDisabled={isDisabled}
						/>
					);
				}

				if (!isMore && !isHorizontal) {
					return (
						<NavigationTitle key={data[key].id}>{t(data[key].text)}</NavigationTitle>
					);
				}

				return null;
			});
		}

		return (
			// eslint-disable-next-line react/jsx-props-no-spreading
			<nav ref={ref} aria-label={id} {...props}>
				<List id={id} horizontal={horizontal}>
					{fillMenu(menu, id, id, horizontal, undefined, disabledMenus)}
					{/* {horizontal && (
						<Item
							rootId={`other-${id}`}
							title={t('More') as string}
							icon='MoreHoriz'
							isHorizontal
							isMore>
							{fillMenu(menu, `other-${id}`, `other-${id}`, false, true)}
						</Item>
					)} */}
				</List>
			</nav>
		);
	},
);
Navigation.displayName = 'Navigation';
Navigation.propTypes = {
	horizontal: PropTypes.bool,
	// @ts-ignore
	menu: PropTypes.shape({
		id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
		text: PropTypes.string,
		path: PropTypes.string,
		icon: PropTypes.string,
		isDisable: PropTypes.bool,
		subMenu: PropTypes.arrayOf(
			PropTypes.shape({
				id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
				text: PropTypes.string,
				path: PropTypes.string,
				icon: PropTypes.string,
				isDisable: PropTypes.bool,
			}),
		),
	}).isRequired,
	id: PropTypes.string.isRequired,
	// className: PropTypes.string,
};
Navigation.defaultProps = {
	horizontal: false,
};

export default Navigation;
