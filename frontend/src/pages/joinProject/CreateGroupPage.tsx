import { useGroupForm } from './hooks/useGroupForm';
import { createGroupByPublicToken } from './data/joinProjectData';
import GroupForm from './components/GroupForm';
import styles from './styles/CreateGroupPage.module.scss';

export default function CreateGroupPage() {
    const {
        token,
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
    } = useGroupForm('create');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            setLoading(actionKey, true);
            clearError(actionKey);

            const result = await createGroupByPublicToken(token!, memberForm);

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
        <div className={styles['create-group-page']}>
            <div className={styles['create-group-container']}>
                <div className={styles['header']}>
                    <button onClick={handleBack} className={styles['back-btn']}>
                        ← Retour aux groupes
                    </button>
                    <h1>Créer un nouveau groupe</h1>
                    <p>Remplissez vos informations ci-dessous pour créer automatiquement votre groupe</p>
                </div>

                <GroupForm
                    memberForm={memberForm}
                    onInputChange={handleInputChange}
                    onSubmit={handleSubmit}
                    loading={loading}
                    error={error}
                    type="create"
                />
            </div>
        </div>
    );
}