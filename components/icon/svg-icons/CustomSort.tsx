import { COLORS } from '@styles/colors';
import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomSort = ({
	props,
	sortDir = null,
}: {
	props?: SVGProps<SVGSVGElement>;
	sortDir?: string | null;
}) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='16'
		height='16'
		viewBox='0 0 16 16'
		fill='none'
		{...props}>
		<g clipPath='url(#clip0_42344_14836)'>
			<path d='M4 7L8 3L12 7H4Z' fill={`${sortDir === 'asc' ? '#4D69FA' : COLORS.gray500}`} />
			<path
				d='M12 9L8 13L4 9L12 9Z'
				fill={`${sortDir === 'desc' ? '#4D69FA' : COLORS.gray500}`}
			/>
		</g>
	</svg>
);
export default SvgCustomSort;
