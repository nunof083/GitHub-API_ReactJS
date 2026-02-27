import styles from '../styles/ProjectConfigurationPage.module.scss';

interface SubmitButtonProps {
  isCreating?: boolean;
}

export default function SubmitButton({ isCreating = false }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      className={styles['submit-config-btn']}
      disabled={isCreating}
    >
      {isCreating ? 'Création en cours...' : 'Créer le projet'}
    </button>
  );
}