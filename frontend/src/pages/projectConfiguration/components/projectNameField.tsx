import styles from '../styles/ProjectConfigurationPage.module.scss';

interface ProjectNameFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ProjectNameField({ value, onChange }: ProjectNameFieldProps) {
  return (
    <div className={styles['form-section']}>
      <label className={styles['form-label']}>
        Nom du projet <span className={styles['required']}>*</span>
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles['form-input']}
        placeholder="Ex: Projet de développement web"
        required
      />
    </div>
  );
}