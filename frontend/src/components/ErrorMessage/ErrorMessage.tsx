import styles from './ErrorMessage.module.scss';

interface ErrorMessageProps {
  message: string;
  type?: 'error' | 'warning' | 'info';
  onClose?: () => void;
}

export default function ErrorMessage({ message, type = 'error', onClose }: ErrorMessageProps) {
  return (
    <div className={`${styles.errorMessage} ${styles[type]}`}>
      <span className={styles.icon}>
        {type === 'error' && '❌'}
        {type === 'warning' && '⚠️'}
        {type === 'info' && 'ℹ️'}
      </span>
      <span className={styles.text}>{message}</span>
      {onClose && (
        <button 
          type="button" 
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Fermer le message"
        >
          ✕
        </button>
      )}
    </div>
  );
}