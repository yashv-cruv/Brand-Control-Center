import { useRouter } from 'next/router';
import Button from '@components/bootstrap/Button';
import { CustomGoogle } from '@components/icon/svg-icons';
import Spinner from '@components/bootstrap/Spinner';
import { continueWithThirdpartyAPI } from '@lib/api/sso';

interface IProps {
	isLoading: boolean; // When login by Email
	isSsoLoading: boolean;
	setIsSsoLoading: (status: boolean) => void;
}

const ContinueWithGoogle = ({ isLoading, isSsoLoading, setIsSsoLoading }: IProps) => {
	const router = useRouter();

	const initGoogle = () => {
		setIsSsoLoading(true);
		// Post-login: Store post login path for continue
		if (router?.query?.redirect) {
			sessionStorage.setItem('redirect', router.query.redirect as string);
		}
		continueWithThirdpartyAPI()
			.then((data) => {
				if (data.code === 200) {
					const { url } = data.data;
					router.replace(url).then(() => {
						setTimeout(() => {
							setIsSsoLoading(false);
						}, 500);
					});
				} else {
					setIsSsoLoading(false);
				}
			})
			.catch(() => setIsSsoLoading(false));
	};

	return (
		<Button
			color='light'
			isLight
			onClick={initGoogle}
			className='w-100 d-flex align-items-center border bg-body gap-1'
			isDisable={isSsoLoading || isLoading}>
			<CustomGoogle width={24} height={24} className='' />
			<span className='w-100 text-center fw-medium text-gray-900'>Continue with Google</span>
			{isSsoLoading && <Spinner isSmall inButton color='dark' className='flex-shrink-0' />}
		</Button>
	);
};

export default ContinueWithGoogle;
