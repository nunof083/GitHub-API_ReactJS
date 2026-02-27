import styles from './LoadingButton.module.scss';

interface LoadingButtonProps {
  type?: 'button' | 'submit';
  loading: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  loadingText?: string;
}

export default function LoadingButton({
  type = 'button',
  loading,
  disabled = false,
  onClick,
  children,
  variant = 'primary',
  loadingText = 'Chargement...'
}: LoadingButtonProps) {
  return (
    <button
      type={type}
      className={`${styles.loadingButton} ${styles[variant]} ${loading ? styles.loading : ''}`}
      disabled={loading || disabled}
      onClick={onClick}
    >
      {loading && <span className={styles.spinner}></span>}
      <span className={styles.buttonText}>
        {loading ? loadingText : children}
      </span>
    </button>
  );
}