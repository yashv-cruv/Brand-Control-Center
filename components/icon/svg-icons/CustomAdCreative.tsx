import type { SVGProps } from 'react';
import * as React from 'react';

const SvgAdCreative = ({
	props,
	sortDir = null,
}: {
	props?: SVGProps<SVGSVGElement>;
	sortDir?: string | null;
}) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='35'
		height='22'
		viewBox='0 0 22 22'
		fill='none'
		{...props}>
		<g clipPath='url(#clip0_58634_283417)'>
			<path
				d='M14.9326 0.87793H6.14924C5.18308 0.87793 4.39258 1.66843 4.39258 2.6346V18.4446C4.39258 19.4108 5.18308 20.2013 6.14924 20.2013H14.9326C15.8987 20.2013 16.6892 19.4108 16.6892 18.4446V2.6346C16.6892 1.66843 15.8987 0.87793 14.9326 0.87793ZM6.14924 3.51293V2.6346H14.9326V3.51293H6.14924ZM6.14924 15.8096V5.2696H14.9326V15.8096H6.14924ZM6.14924 18.4446V17.5663H14.9326V18.4446H6.14924Z'
				fill='currentColor'
			/>
			<path d='M14.0534 6.14844H7.02734V7.90495H14.0534V6.14844Z' fill='currentColor' />
		</g>
		<defs>
			<clipPath id='clip0_58634_283417'>
				<rect width='21.08' height='21.08' fill='white' />
			</clipPath>
		</defs>
	</svg>
);
export default SvgAdCreative;
