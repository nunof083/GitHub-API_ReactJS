import { useState, useEffect } from 'react';
import styles from './RateLimitWarning.module.scss';

interface RateLimitWarningProps {
  attempts: number;
  maxAttempts: number;
  cooldownTime?: number;
  onCooldownComplete?: () => void;
}

export default function RateLimitWarning({
  attempts,
  maxAttempts,
  cooldownTime = 60000, // 1 minute par défaut
  onCooldownComplete
}: RateLimitWarningProps) {
  const [timeRemaining, setTimeRemaining] = useState(cooldownTime);
  const [isInCooldown, setIsInCooldown] = useState(attempts >= maxAttempts);

  useEffect(() => {
    if (attempts >= maxAttempts && !isInCooldown) {
      setIsInCooldown(true);
      setTimeRemaining(cooldownTime);
    }
  }, [attempts, maxAttempts, cooldownTime, isInCooldown]);

  useEffect(() => {
    if (!isInCooldown || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1000) {
          setIsInCooldown(false);
          onCooldownComplete?.();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isInCooldown, timeRemaining, onCooldownComplete]);

  const formatTime = (ms: number) => {
    const seconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${seconds}s`;
  };

  if (attempts === 0) return null;

  if (isInCooldown) {
    return (
      <div className={`${styles.rateLimitWarning} ${styles.blocked}`}>
        <span className={styles.icon}>🔒</span>
        <div className={styles.content}>
          <div className={styles.message}>
            Trop de tentatives échouées. Réessayez dans {formatTime(timeRemaining)}.
          </div>
          <div className={styles.progressBar}>
            <div 
              className={styles.progress}
              style={{ 
                width: `${((cooldownTime - timeRemaining) / cooldownTime) * 100}%` 
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (attempts < maxAttempts) {
    return (
      <div className={`${styles.rateLimitWarning} ${styles.warning}`}>
        <span className={styles.icon}>⚠️</span>
        <span className={styles.message}>
          Tentative {attempts}/{maxAttempts}
        </span>
      </div>
    );
  }

  return null;
}