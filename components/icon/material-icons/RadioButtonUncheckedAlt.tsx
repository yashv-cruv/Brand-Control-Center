import { COLORS } from '@styles/colors';
import React, { SVGProps } from 'react';

const SvgRadioButtonUncheckedAlt = (props: SVGProps<SVGSVGElement>) => {
	return (
		<svg width='18' height='19' viewBox='0 0 18 19' fill='none' {...props}>
			<circle cx='9' cy='9.5' r='8.5' fill={COLORS.gray100} stroke='#DEE2E6' />
		</svg>
	);
};

export default SvgRadioButtonUncheckedAlt;
