import { useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useProject } from '../../contexts/projectContext';
import { useUI } from '../../contexts/uiContext';
import { fetchProjectGroupsByPublicToken } from './data/joinProjectData';
import GroupCard from './components/GroupCard';
import styles from './styles/JoinProjectPage.module.scss';

export default function JoinProjectPage() {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    
    // Utiliser les contexts
    const {
        groups,
        setGroups,
        projectName,
        setProjectName,
        successMessage,
        showSuccess
    } = useProject();
    
    const {
        isLoading,
        setLoading,
        getError,
        setError,
        clearError
    } = useUI();

    const loading = isLoading('loadGroups');
    const error = getError('loadGroups');

    useEffect(() => {
        // Vérifier s'il y a un message de succès dans l'état de navigation
        if (location.state && (location.state as any).message) {
            showSuccess((location.state as any).message);
        }

        const loadGroups = async () => {
            if (!token) {
                setError('loadGroups', 'Token de projet invalide');
                return;
            }

            try {
                setLoading('loadGroups', true);
                clearError('loadGroups');
                const data = await fetchProjectGroupsByPublicToken(token);
                setGroups(data.groups);
                setProjectName(data.projectName);
            } catch (error: any) {
                setError('loadGroups', error?.message || 'Impossible de charger les groupes du projet');
                console.error('Error loading groups:', error);
            } finally {
                setLoading('loadGroups', false);
            }
        };

        loadGroups();
    }, [token, location.state]); // Supprimer les fonctions des dépendances

    const handleCreateGroup = () => {
        navigate(`/jointproject/${token}/create-group`);
    };

    const handleJoinGroup = (groupId: string) => {
        navigate(`/jointproject/${token}/join-group/${groupId}`);
    };

    if (loading) return <div className={styles['loading']}>Chargement des groupes...</div>;
    if (error) return <div className={styles['error']}>Erreur: {error}</div>;

    return (
        <div className={styles['join-project-page']}>
            <div className={styles['join-project-container']}>
                {successMessage && (
                    <div className={styles['success-message']}>
                        {successMessage}
                    </div>
                )}

                <div className={styles['header']}>
                    <h1>Rejoindre le projet</h1>
                    <h2>{projectName}</h2>
                    <p>Choisissez un groupe existant ou créez-en un nouveau</p>
                </div>

                <div className={styles['groups-section']}>
                    <div className={styles['groups-header']}>
                        <h3>Groupes disponibles</h3>
                        <span className={styles['groups-count']}>
                            {groups.length} groupe{groups.length !== 1 ? 's' : ''}
                        </span>
                    </div>

                    <div className={styles['groups-list']}>
                        {groups.length === 0 ? (
                            <div className={styles['no-groups']}>
                                <p>Aucun groupe créé pour ce projet</p>
                                <p>Soyez le premier à créer un groupe !</p>
                            </div>
                        ) : (
                            groups.map((group) => (
                                <GroupCard
                                    key={group.id}
                                    group={group}
                                    onJoin={() => handleJoinGroup(group.id.toString())}
                                />
                            ))
                        )}
                    </div>
                </div>

                <button
                    onClick={handleCreateGroup}
                    className={styles['create-group-btn']}
                >
                    + Créer un nouveau groupe
                </button>
            </div>
        </div>
    );
}