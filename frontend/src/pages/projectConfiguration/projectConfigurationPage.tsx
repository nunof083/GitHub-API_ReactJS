import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "../../contexts/formContext";
import { useUI } from "../../contexts/uiContext";
import { useOrganizations } from "../../contexts/organizationContext";
import styles from './styles/ProjectConfigurationPage.module.scss';
import BackButton from './components/backButton';
import ProjectNameField from './components/projectNameField';
import GroupIdentifierField from './components/groupIdentifierField';
import MinMembersField from './components/minMembersField';
import MaxMembersField from './components/maxMembersField';
import OrganizationField from './components/organizationField';
import SubmitButton from './components/submitButton';
import UrlDisplay from './components/urlDisplay';
import FinalBackButton from './components/finalBackButton';
import { CreateProjects } from './data/projectsData';

export default function ProjectConfigurationPage() {
  const navigate = useNavigate();
  
  // Utiliser les contexts
  const {
    projectForm,
    updateProjectField,
    validateProjectForm,
    generateUniqueUrl
  } = useForm();
  
  const {
    isLoading,
    setLoading,
    getError,
    setError,
    clearError
  } = useUI();

  const {
    organizations,
    loadUserOrganizations,
    loading: loadingOrgs,
    error: orgError
  } = useOrganizations();

  const loading = isLoading('createProject');
  const error = getError('createProject');

  const minMemberErrorText = 'Membres minimum ne peuvent pas être supérieurs au nombre maximum de membres';

  // Générer une URL unique et charger les organisations au démarrage
  useEffect(() => {
    // Générer URL unique
    const url = generateUniqueUrl();
    updateProjectField('uniqueUrl', url);
    
    // Charger les organisations de l'utilisateur
    const stored = localStorage.getItem('user');
    const user = stored ? JSON.parse(stored) : null;
    
    if (user?.id) {
      loadUserOrganizations(user.id);
    } else {
      setError('createProject', 'Vous devez être connecté pour créer un projet');
    }
  }, []); // Exécuter une seule fois au montage

  const copyToClipboard = () => {
    navigator.clipboard.writeText(projectForm.uniqueUrl);
    alert("URL copiée dans le presse-papiers !");
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateProjectForm()) {
      setError('createProject', 'Veuillez remplir tous les champs correctement');
      return;
    }

    const minMembersNum = parseInt(projectForm.minMembers);
    const maxMembersNum = parseInt(projectForm.maxMembers);

    if (minMembersNum > maxMembersNum) {
      setError('createProject', minMemberErrorText);
      return;
    }

    try {
      setLoading('createProject', true);
      clearError('createProject');

      const result = await CreateProjects(
        projectForm.projectName,
        minMembersNum,
        maxMembersNum,
        projectForm.selectedOrganization,
        projectForm.uniqueUrl,
        projectForm.groupIdentifier
      );

      if (result.success && result.project) {
        updateProjectField('projectName', '');
        updateProjectField('showUrl', true);
      } else {
        const errorMessage = result.message || 'Échec de la création du projet';
        setError('createProject', errorMessage);
      }
    } catch (err) {
      setError('createProject', 'Impossible de créer le projet. Veuillez réessayer.');
      console.error('Error creating project:', err);
    } finally {
      setLoading('createProject', false);
    }
  };

  const handleBackToProjects = () => {
    navigate('/projets');
  };

  return (
    <div className={styles['config-page']}>
      <div className={styles['config-container']}>
        <BackButton onBack={handleBackToProjects} />

        <h1 className={styles['config-title']}>
          Configuration du Projet
        </h1>

        {/* Affichage général des erreurs */}
        {error && (
          <div className={styles['error-message']}>
            <p>{error}</p>
          </div>
        )}

        {/* Erreur de chargement des organisations */}
        {orgError && (
          <div className={styles['error-message']}>
            <p>{orgError}</p>
          </div>
        )}

        <form onSubmit={handleCreateProject} className={styles['config-form']}>
          <ProjectNameField
            value={projectForm.projectName}
            onChange={(value) => updateProjectField('projectName', value)}
          />
          <GroupIdentifierField
            value={projectForm.groupIdentifier}
            onChange={(value) => updateProjectField('groupIdentifier', value)}
          />
          <div className={styles['form-row']}>
            <MinMembersField
              value={projectForm.minMembers}
              onChange={(value) => updateProjectField('minMembers', value)}
            />
            <MaxMembersField
              value={projectForm.maxMembers}
              onChange={(value) => updateProjectField('maxMembers', value)}
            />
          </div>
          {error && error.includes(minMemberErrorText) && (
            <div className={styles['field-error']}>
               <p>{error}</p>
            </div>
          )}
          <OrganizationField
            value={projectForm.selectedOrganization}
            onChange={(value) => updateProjectField('selectedOrganization', value)}
            organizations={organizations}
            isLoading={loadingOrgs}
          />
          <SubmitButton isCreating={loading} />
        </form>

        {projectForm.showUrl && (
          <>
            <UrlDisplay
              uniqueUrl={projectForm.uniqueUrl}
              onCopy={copyToClipboard}
            />
            <FinalBackButton onBack={handleBackToProjects} />
          </>
        )}
      </div>
    </div>
  );
}