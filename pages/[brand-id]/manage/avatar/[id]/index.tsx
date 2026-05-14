import { NextPage } from 'next';
import Head from 'next/head';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import AvatarCreationForm from '../../../../../common/partial/Manage/Avatar/AvatarCreationForm';

const Id: NextPage = () => {
	const { existingAvatarDetails } = useManageAvatarStore();
	return (
		<PageWrapper>
			<Head>
				<title>Avatar</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							// Todo: Use path from menu.ts
							{ title: 'Avatar', to: '/manage/avatar' },
							{
								title:
									(existingAvatarDetails
										? existingAvatarDetails?.persona.name
										: 'New Avatar') || '',
								to: '',
							},
						]}
						isToHome={false}
						divider='>'
					/>
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid'>
				<AvatarCreationForm />
			</Page>
		</PageWrapper>
	);
};

export default Id;
