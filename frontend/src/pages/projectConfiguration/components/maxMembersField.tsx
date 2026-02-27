import styles from '../styles/ProjectConfigurationPage.module.scss';

interface MaxMembersFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function MaxMembersField({ value, onChange }: MaxMembersFieldProps) {
  return (
    <div className={styles['form-section']}>
      <label className={styles['form-label']}>
        Max membres <span className={styles['required']}>*</span>
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles['form-input']}
        placeholder="5"
        min="1"
        required
      />
    </div>
  );
}