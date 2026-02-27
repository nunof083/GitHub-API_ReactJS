import { useGroupForm } from './hooks/useGroupForm';
import { joinGroupByPublicToken } from './data/joinProjectData';
import GroupForm from './components/GroupForm';
import styles from './styles/JoinGroupPage.module.scss';

export default function JoinGroupPage() {
    const {
        token,
        groupId,
        memberForm,
        loading,
        error,
        actionKey,
        handleInputChange,
        validateForm,
        handleSuccess,
        handleError,
        handleBack,
        setLoading,
        clearError
    } = useGroupForm('join');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        try {
            setLoading(actionKey, true);
            clearError(actionKey);

            const result = await joinGroupByPublicToken(token!, groupId!, memberForm);

            if (result.success) {
                handleSuccess();
            } else {
                handleError(result.message);
            }
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(actionKey, false);
        }
    };

    return (
        <div className={styles['join-group-page']}>
            <div className={styles['join-group-container']}>
                <div className={styles['header']}>
                    <button onClick={handleBack} className={styles['back-btn']}>
                        Retour aux groupes
                    </button>
                    <h1>Rejoindre le groupe</h1>
                    <p>Remplissez vos informations pour rejoindre ce groupe</p>
                </div>

                <GroupForm
                    memberForm={memberForm}
                    onInputChange={handleInputChange}
                    onSubmit={handleSubmit}
                    loading={loading}
                    error={error}
                    type="join"
                />
            </div>
        </div>
    );
}