import React from 'react';
import styles from './GroupForm.module.scss';

interface GroupFormProps {
    memberForm: {
        firstName: string;
        lastName: string;
        email: string;
        githubName: string;
        groupPassword: string;
    };
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSubmit: (e: React.FormEvent) => void;
    loading: boolean;
    error: string | null;
    type: 'create' | 'join';
}

export default function GroupForm({ 
    memberForm, 
    onInputChange, 
    onSubmit, 
    loading, 
    error, 
    type 
}: GroupFormProps) {
    const isCreate = type === 'create';
    
    return (
        <form onSubmit={onSubmit} className={styles['group-form']}>
            <div className={styles['member-info-section']}>
                <h3>Vos informations</h3>
                
                <div className={styles['form-row']}>
                    <div className={styles['form-section']}>
                        <label className={styles['form-label']}>
                            Prénom <span className={styles['required']}>*</span>
                        </label>
                        <input
                            type="text"
                            name="firstName"
                            value={memberForm.firstName}
                            onChange={onInputChange}
                            className={styles['form-input']}
                            placeholder="Votre prénom"
                            required
                        />
                    </div>

                    <div className={styles['form-section']}>
                        <label className={styles['form-label']}>
                            Nom <span className={styles['required']}>*</span>
                        </label>
                        <input
                            type="text"
                            name="lastName"
                            value={memberForm.lastName}
                            onChange={onInputChange}
                            className={styles['form-input']}
                            placeholder="Votre nom"
                            required
                        />
                    </div>
                </div>

                <div className={styles['form-section']}>
                    <label className={styles['form-label']}>
                        Email étudiant <span className={styles['required']}>*</span>
                    </label>
                    <input
                        type="email"
                        name="email"
                        value={memberForm.email}
                        onChange={onInputChange}
                        className={styles['form-input']}
                        placeholder="ab123456@student.helha.be"
                        required
                    />
                    <p className={styles['field-hint']}>
                        Format requis: ab123456@student.helha.be
                    </p>
                </div>

                <div className={styles['form-section']}>
                    <label className={styles['form-label']}>
                        Nom GitHub <span className={styles['required']}>*</span>
                    </label>
                    <input
                        type="text"
                        name="githubName"
                        value={memberForm.githubName}
                        onChange={onInputChange}
                        className={styles['form-input']}
                        placeholder="votre-nom-github"
                        required
                    />
                </div>

                <div className={styles['form-section']}>
                    <label className={styles['form-label']}>
                        Mot de passe du groupe <span className={styles['required']}>*</span>
                    </label>
                    <input
                        type="password"
                        name="groupPassword"
                        value={memberForm.groupPassword}
                        onChange={onInputChange}
                        className={styles['form-input']}
                        placeholder={isCreate ? "Minimum 4 caractères" : "Mot de passe du groupe"}
                        required
                        minLength={isCreate ? 4 : undefined}
                    />
                    {isCreate && (
                        <p className={styles['field-hint']}>
                            Ce mot de passe sera requis pour que d'autres étudiants puissent rejoindre votre groupe
                        </p>
                    )}
                </div>
            </div>

            {error && (
                <div className={styles['error-message']}>
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className={styles['submit-btn']}
            >
                {loading 
                    ? (isCreate ? 'Création...' : 'Inscription...') 
                    : (isCreate ? 'Créer le groupe' : 'Rejoindre le groupe')
                }
            </button>
        </form>
    );
}