import type { SVGProps } from 'react';
import * as React from 'react';

const CustomQuests = ({
	props,
	sortDir = null,
}: {
	props?: SVGProps<SVGSVGElement>;
	sortDir?: string | null;
}) => (
	<svg
		width='24'
		height='24'
		viewBox='0 0 24 24'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...props}>
		<g clip-path='url(#clip0_10204_59159)'>
			<path
				opacity='0.3'
				d='M11.9997 13.9992C10.3499 13.9992 9 12.6493 9 10.9995V5H14.9995V10.9995C14.9995 12.6493 13.6496 13.9992 11.9997 13.9992Z'
				fill='currentColor'
			/>
			<path
				d='M19 5H17V3H7V5H5C3.9 5 3 5.9 3 7V8C3 10.55 4.92 12.63 7.39 12.94C7.70625 13.6894 8.2002 14.3505 8.82916 14.8662C9.45813 15.3819 10.2032 15.7367 11 15.9V19H7V21H17V19H13V15.9C13.7968 15.7367 14.5419 15.3819 15.1708 14.8662C15.7998 14.3505 16.2937 13.6894 16.61 12.94C19.08 12.63 21 10.55 21 8V7C21 5.9 20.1 5 19 5ZM5 8V7H7V10.82C5.84 10.4 5 9.3 5 8ZM12 14C10.35 14 9 12.65 9 11V5H15V11C15 12.65 13.65 14 12 14ZM19 8C19 9.3 18.16 10.4 17 10.82V7H19V8Z'
				fill='currentColor'
			/>
		</g>
		<defs>
			<clipPath id='clip0_10204_59159'>
				<rect width='24' height='24' fill='white' />
			</clipPath>
		</defs>
	</svg>
);

export default CustomQuests;
