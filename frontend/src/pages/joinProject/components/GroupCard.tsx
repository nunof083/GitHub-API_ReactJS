import { Group } from '../../../models/group';
import styles from '../styles/JoinProjectPage.module.scss';

interface GroupCardProps {
    group: Group;
    onJoin: () => void;
}

// Fonction utilitaire pour capitaliser la première lettre
const capitalizeFirstLetter = (str: string): string => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export default function GroupCard({ group, onJoin }: GroupCardProps) {
    return (
        <div className={styles['group-card']}>
            <div className={styles['group-header']}>
                <h4 className={styles['group-name']}>{capitalizeFirstLetter(group.displayName)}</h4>
                <div className={styles['group-status']}>
                    <span className={`${styles['status-badge']} ${group.isFull ? styles['full'] : styles['available']}`}>
                        {group.members.length}/{group.maxMembers} membres
                    </span>
                </div>
            </div>

            <div className={styles['group-members']}>
                <h5>Membres actuels :</h5>
                {group.members.length === 0 ? (
                    <p className={styles['no-members']}>Aucun membre pour le moment</p>
                ) : (
                    <ul className={styles['members-list']}>
                        {group.members.map((member) => (
                            <li key={member.id} className={styles['member-item']}>
                                <span className={styles['member-name']}>
                                    {member.firstName} {member.lastName}
                                </span>
                                <span className={styles['member-github']}>
                                    @{member.githubName}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className={styles['group-actions']}>
                {group.isFull ? (
                    <button disabled className={styles['join-btn-disabled']}>
                        Groupe complet
                    </button>
                ) : (
                    <button onClick={onJoin} className={styles['join-btn']}>
                        Rejoindre ce groupe
                    </button>
                )}
                
                {!group.isFull && (
                    <span className={styles['available-spots']}>
                        {group.availableSpots} place{group.availableSpots !== 1 ? 's' : ''} disponible{group.availableSpots !== 1 ? 's' : ''}
                    </span>
                )}
            </div>
        </div>
    );
}