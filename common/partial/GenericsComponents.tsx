import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';

export const CommonGroupDeleteMessageComponent = ({ message }: { message: string }) => {
	return (
		<div className='row g-3'>
			<div className='col-12'>{message}</div>
			<div className='col-12'>
				<Alert
					isLight
					color='warning'
					className='m-0 gap-2 py-2 bg-l10-warning border-radius-8'>
					<div className='row g-2'>
						<div className='col-auto'>
							<Icon icon='Info' color='warning' size='lg' className='flex-shrink-0' />
						</div>
						<div className='col'>
							<p className='m-0 fw-medium fs-12px text-gray-700'>
								Schedulers using only this group will be deleted, while those with
								multiple groups will be updated without this group.
							</p>
						</div>
					</div>
				</Alert>
			</div>
		</div>
	);
};
