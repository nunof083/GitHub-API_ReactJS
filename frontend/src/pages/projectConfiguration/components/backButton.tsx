import styles from '../styles/ProjectConfigurationPage.module.scss';

interface BackButtonProps {
  onBack: () => void;
}

export default function BackButton({ onBack }: BackButtonProps) {
  return (
    <div className={styles['back-button-section']}>
      <button
        onClick={onBack}
        className={styles['back-btn']}
      >
       Retour aux projets
      </button>
    </div>
  );
}