import type { SVGProps } from 'react';
import * as React from 'react';

const SvgCustomPen = (props: SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='20'
		height='20'
		viewBox='0 0 20 20'
		fill='currentColor'
		{...props}>
		<g clipPath='url(#clip0_59001_226424)'>
			<path
				opacity='0.3'
				d='M10.0508 8.34961L4.16797 14.2324V14.999H4.93457L10.8174 9.11621L10.0508 8.34961Z'
				fill='currentColor'
			/>
			<path
				d='M12.5 13.3324L9.16667 16.6657H17.5V13.3324H12.5ZM10.05 5.99068L2.5 13.5407V16.6657H5.625L13.175 9.11568L10.05 5.99068ZM4.93333 14.999H4.16667V14.2324L10.05 8.34902L10.8167 9.11568L4.93333 14.999ZM15.5917 6.69902C15.6689 6.62192 15.7302 6.53035 15.772 6.42954C15.8138 6.32873 15.8354 6.22066 15.8354 6.11152C15.8354 6.00238 15.8138 5.89431 15.772 5.7935C15.7302 5.69269 15.6689 5.60111 15.5917 5.52402L13.6417 3.57402C13.4854 3.41901 13.2743 3.33203 13.0542 3.33203C12.8341 3.33203 12.6229 3.41901 12.4667 3.57402L10.9417 5.09902L14.0667 8.22402L15.5917 6.69902Z'
				fill='currentColor'
			/>
		</g>
		<defs>
			<clipPath id='clip0_59001_226424'>
				<rect width='20' height='20' fill='white' />
			</clipPath>
		</defs>
	</svg>
);
export default SvgCustomPen;
