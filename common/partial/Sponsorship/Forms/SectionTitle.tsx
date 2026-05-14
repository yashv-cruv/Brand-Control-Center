import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';

const SectionTitle = ({ title, tooltipText }: { title: string; tooltipText?: string }) => {
	return (
		<p className='fs-14px fw-semibold text-gray-600 m-0'>
			{title}{' '}
			{tooltipText && (
				<Tooltips title={tooltipText ?? ''} className='my-2'>
					<Icon icon='InfoOutline' className='mb-1 ms-1 text-gray-600' size='lg' />
				</Tooltips>
			)}
		</p>
	);
};

export default SectionTitle;
