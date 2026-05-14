import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';

export const PermissionUpdateNote = () => {
	return (
		<Alert className='border-radius-8 bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small align-items-start'>
			<Icon color='warning' icon='info' size='2x' className='flex-shrink-0 fs-4' />
			Note: Some of the permissions may be updated according to your selection if they are
			also accessible from another module
		</Alert>
	);
};
