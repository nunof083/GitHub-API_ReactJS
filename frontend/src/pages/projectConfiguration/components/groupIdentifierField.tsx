import styles from '../styles/ProjectConfigurationPage.module.scss';

interface GroupIdentifierFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function GroupIdentifierField({ value, onChange }: GroupIdentifierFieldProps) {
  return (
    <div className={styles['form-section']}>
      <label className={styles['form-label']}>
        Identifiant du groupe
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles['form-input']}
        placeholder="groupe-###"
      />
      <p className={styles['field-hint']}>
        Utilisez ### pour la numérotation automatique
      </p>
    </div>
  );
}