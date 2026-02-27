import styles from '../styles/ProjectConfigurationPage.module.scss';

interface FinalBackButtonProps {
  onBack: () => void;
}

export default function FinalBackButton({ onBack }: FinalBackButtonProps) {
  return (
    <button
      onClick={onBack}
      className={styles['final-back-btn']}
    >
      Terminer et retourner aux projets
    </button>
  );
}