import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const useOnboardBrandElementsStyles = createUseStyles({
	container: {
		border: `1px solid ${COLORS.gray300}`,
	},
	mobileAppIcon: {
		width: '20px',
		height: '20px',
	},
	faviconIconContainer: {
		composes: '$container',
		width: '100px',
		height: '100px',
	},
	profileLogoContainer: {
		composes: '$container',
		width: '100px',
		height: '100px',
	},
	bannerImageContainer: {
		composes: '$container',
		width: '300px',
		height: '100px',
	},
	sloganImageContainer: {
		composes: '$container',
		width: '400px',
		height: '100px',
	},
	shareImageContainer: {
		composes: '$container',
		width: '400px',
		height: '152px',
	},
});
