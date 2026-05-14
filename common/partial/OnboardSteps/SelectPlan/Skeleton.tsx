const StripeTableSkeleton = () => {
	return (
		<div className='align-items-start d-flex flex-column gap-4 justify-content-center m-auto mt-4 ms-3'>
			<div
				className='skeleton'
				style={{
					width: '100%',
					height: '32px',
					backgroundColor: '#f0f0f0',
					borderRadius: '8px',
				}}
			/>
			<div
				className='skeleton'
				style={{
					width: '100%',
					height: '320px',
					backgroundColor: '#f0f0f0',
					borderRadius: '8px',
				}}
			/>

			<div className='d-flex flex-column gap-2 w-100'>
				<div
					className='skeleton'
					style={{
						width: '100%',
						height: '8px',
						backgroundColor: '#f0f0f0',
						borderRadius: '2px',
					}}
				/>

				<div
					className='skeleton'
					style={{
						width: '100%',
						height: '8px',
						backgroundColor: '#f0f0f0',
						borderRadius: '2px',
					}}
				/>
				<div
					className='skeleton'
					style={{
						width: '100%',
						height: '8px',
						backgroundColor: '#f0f0f0',
						borderRadius: '2px',
					}}
				/>
				<div
					className='skeleton'
					style={{
						width: '100%',
						height: '8px',
						backgroundColor: '#f0f0f0',
						borderRadius: '2px',
					}}
				/>
				<div
					className='skeleton'
					style={{
						width: '100%',
						height: '8px',
						backgroundColor: '#f0f0f0',
						borderRadius: '8px',
					}}
				/>
			</div>

			<div
				className='skeleton'
				style={{
					width: '160px',
					height: '32px',
					backgroundColor: '#f0f0f0',
					borderRadius: '8px',
				}}
			/>
		</div>
	);
};

export default StripeTableSkeleton;
