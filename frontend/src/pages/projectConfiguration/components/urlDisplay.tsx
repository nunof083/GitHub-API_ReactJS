import styles from '../styles/ProjectConfigurationPage.module.scss';

interface UrlDisplayProps {
  uniqueUrl: string;
  onCopy: () => void;
}

export default function UrlDisplay({ uniqueUrl, onCopy }: UrlDisplayProps) {
  return (
    <div className={styles['url-section']}>
      <label className={styles['url-label']}>
        URL d'inscription au projet
      </label>
      <div className={styles['url-container']}>
        <input
          type="text"
          value={uniqueUrl}
          readOnly
          className={styles['url-input']}
        />
        <button
          type="button"
          onClick={onCopy}
          className={styles['copy-btn']}
        >
          Copier
        </button>
      </div>
      <p className={styles['url-hint']}>
        Partagez cette URL avec les étudiants pour qu'ils puissent rejoindre le projet
      </p>
    </div>
  );
}