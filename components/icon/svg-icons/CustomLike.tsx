import type { SVGProps } from 'react';

const CustomLike = ({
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
				d='M10.2748 17.7542C10.1166 17.8943 9.87856 17.8939 9.72092 17.7531L8.78906 16.921C4.4974 13.1035 1.66406 10.5858 1.66406 7.49591C1.66406 4.9782 3.26406 3 5.83073 3C7.68698 3 8.82212 4.48483 9.69004 5.54864C9.85023 5.74499 10.1446 5.74499 10.3048 5.54864C11.1727 4.48483 12.3078 3 14.1641 3C16.7307 3 18.3307 4.9782 18.3307 7.49591C18.3307 10.5858 15.4974 13.1035 11.2057 16.9292L10.2748 17.7542Z'
				stroke='black'
				strokeWidth='1.25'
			/>
		</svg>
	);
};

export default CustomLike;
