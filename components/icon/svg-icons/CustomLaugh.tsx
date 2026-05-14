import type { SVGProps } from 'react';

const CustomLaugh = ({
	props,
	variant,
}: {
	props: SVGProps<SVGSVGElement>;
	variant?: 'outline';
}) => {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='20'
			height='21'
			viewBox='0 0 20 21'
			fill='none'
			{...props}>
			<path
				d='M10 18.5C14.4183 18.5 18 14.9183 18 10.5C18 6.08172 14.4183 2.5 10 2.5C5.58172 2.5 2 6.08172 2 10.5C2 14.9183 5.58172 18.5 10 18.5Z'
				stroke='black'
				strokeWidth='1.25'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M10 15.5C12.1526 15.5 13.9421 14.1674 14.307 12.4122C14.3819 12.0517 14.0765 11.75 13.7083 11.75H6.29167C5.92348 11.75 5.61807 12.0517 5.693 12.4122C6.05787 14.1674 7.84738 15.5 10 15.5Z'
				fill='black'
			/>
			<path
				d='M13.9576 7.68179L11.6131 8.83067L13.9421 9.62774'
				stroke='black'
				strokeWidth='0.833333'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
			<path
				d='M6.00718 7.73406L8.41442 8.74488L6.13571 9.67583'
				stroke='black'
				strokeWidth='0.833333'
				strokeLinecap='round'
				strokeLinejoin='round'
			/>
		</svg>
	);
};

export default CustomLaugh;
