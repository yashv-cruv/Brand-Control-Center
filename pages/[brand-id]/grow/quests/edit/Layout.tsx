import { useQuestStore } from '@common/partial/Quest/store';
import showNotification from '@components/extras/showNotification';
import { getQuest } from '@lib/api/quest';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';

interface QuestLayoutProps {
	children: React.ReactNode;
}

const QuestLayout = ({ children }: QuestLayoutProps) => {
	const params = useParams();
	const id = params?.id as string;
	const { setEditQuest } = useQuestStore();
	const questStoreData = useQuestStore((state) => state.editQuest);

	useEffect(() => {
		if (!id) return;

		const fetchQuest = async () => {
			try {
				const res = await getQuest(id);
				const { quest } = res.data;
				if (questStoreData?.id !== id) {
					setEditQuest({
						id,
						title: quest.title,
						description: quest.description,
						objective: quest.objective,
						tileImage: quest.image,
						startDate: quest.start_date,
						endDate: quest.end_date,
						requirements: quest.tasks.map((q: any) => ({ ...q, id: q._id })),
						totalBudget: quest.total_budget,
						earningType: quest.earning_type.toLowerCase(),
						maxEarnings: quest.max_earnings,
						stepsCleared: 4,
					});
				}
			} catch (error) {
				console.error(error);
				showNotification('Error!', 'Quest not found');
			}
		};

		fetchQuest();
	}, [id, questStoreData, setEditQuest]);

	return <div className='w-100'>{children}</div>;
};

export default QuestLayout;
