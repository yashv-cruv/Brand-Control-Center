import Icon from '@components/icon/Icon';

interface SourceIcon {
	icon: string;
	text: string;
	className?: string;
}

export const getSourceIconAndText = (title: string): SourceIcon => {
	switch (title.toLowerCase()) {
		case 'local':
			return { icon: 'Computer', text: 'Computer', className: 'text-gray-600' };
		case 'gdrive':
		case 'google':
			return { icon: 'CustomGoogleDrive', text: 'Google Drive' };
		case 'dropbox':
			return { icon: 'CustomDropbox', text: 'DropBox' };
		case 's3':
			return { icon: 'CustomS3Bucket', text: 'S3 Bucket' };
		case 'url':
			return { icon: 'InsertLink', text: 'URL' };
		case 'rss':
			return { icon: 'CustomRss', text: 'RSS Feed' };
		case 'json':
			return { icon: 'CustomJson', text: 'JSON Feed' };
		case 'xml':
			return { icon: 'CustomXml', text: 'XML Feed' };
		default:
			return { icon: 'Unknown', text: 'Unknown Source' };
	}
};

const getSource = (source: string) => {
	const { icon, text, className } = getSourceIconAndText(source);

	return (
		<div className='d-flex align-items-center gap-2'>
			<Icon icon={icon} size='2x' className={className} />
			<span>{text}</span>
		</div>
	);
};

export default getSource;
