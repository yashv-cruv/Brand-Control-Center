import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomImport = (props: SVGProps<SVGSVGElement>) => (
	<svg
		width='22'
		height='22'
		viewBox='0 0 22 22'
		fill='currentColor'
		className='svg-icon'
		{...props}>
		<g clipPath='url(#clip0_8652_418161)'>
			<path
				d='M18.4456 2.64453H2.63557C1.66941 2.64453 0.878906 3.43503 0.878906 4.4012V7.90575H2.63557V4.38363H18.4456V16.7066H2.63557V13.1757H0.878906V16.6979C0.878906 17.664 1.66941 18.437 2.63557 18.437H18.4456C19.4117 18.437 20.2022 17.664 20.2022 16.6979V4.4012C20.2022 3.9353 20.0172 3.48849 19.6877 3.15905C19.3583 2.82961 18.9115 2.64453 18.4456 2.64453ZM9.66224 14.0541L13.1756 10.5407L9.66224 7.02741V9.66241H0.878906V11.4191H9.66224V14.0541Z'
				fill='white'
			/>
		</g>
	</svg>
);
export default SvgCustomImport;
