import { useEffect } from 'react';
import styles from './SuccessMessage.module.scss';

interface SuccessMessageProps {
  message: string;
  duration?: number;
  onComplete?: () => void;
}

export default function SuccessMessage({ 
  message, 
  duration = 3000, 
  onComplete 
}: SuccessMessageProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  return (
    <div className={styles.successMessage}>
      <span className={styles.icon}>✅</span>
      <span className={styles.text}>{message}</span>
      <div className={styles.progressBar}>
        <div 
          className={styles.progress} 
          style={{ 
            animationDuration: `${duration}ms` 
          }}
        />
      </div>
    </div>
  );
}