interface DividerProps {
	[key: string]: any;
}

const Divider = ({ ...props }: DividerProps) => {
	return (
		// eslint-disable-next-line react/jsx-props-no-spreading
		<div {...props}>
			<div className='border border-1' />
		</div>
	);
};

export default Divider;
