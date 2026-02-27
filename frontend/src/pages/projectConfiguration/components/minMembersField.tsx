import styles from '../styles/ProjectConfigurationPage.module.scss';

interface MinMembersFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function MinMembersField({ value, onChange }: MinMembersFieldProps) {
  return (
    <div className={styles['form-section']}>
      <label className={styles['form-label']}>
        Min membres <span className={styles['required']}>*</span>
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles['form-input']}
        placeholder="2"
        min="1"
        required
      />
    </div>
  );
}