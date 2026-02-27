import styles from '../styles/ProjectConfigurationPage.module.scss';
import { Organization } from '../../../models/organization';

interface OrganizationFieldProps {
  value: string;
  onChange: (value: string) => void;
  organizations: Organization[];
  isLoading?: boolean;
}

export default function OrganizationField({ value, onChange, organizations, isLoading }: OrganizationFieldProps) {
  return (
    <div className={styles['form-section']}>
      <label className={styles['form-label']}>
        Organisation GitHub <span className={styles['required']}>*</span>
      </label>
      {isLoading ? (
        <div className={styles['loading']}>
          Chargement des organisations...
        </div>
      ) : (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={styles['form-select']}
          required
        >
          <option value="">Sélectionnez une organisation GitHub</option>
          <option value="personal">Compte personnel</option>
          {organizations.map((org) => (
            <option key={org.id} value={org.login}>
              {org.name || org.login}
            </option>
          ))}
        </select>
      )}
      {organizations.length === 0 && !isLoading && (
        <div className={styles['info-message']}>
          Aucune organisation trouvée. Vous pouvez créer le projet dans votre compte personnel.
        </div>
      )}
    </div>
  );
}