import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useProject } from '../../../contexts/projectContext';
import { useUI } from '../../../contexts/uiContext';
import { fetchProjects } from '../../projectConfiguration/data/projectsData';
import { buildProjectUrl } from '../../../utils/projectUrl';
import styles from '../styles/ProjectsPage.module.scss';

export default function LoadProjects() {
    const navigate = useNavigate();
    
    // Utiliser les contexts
    const { projects, setProjects } = useProject();
    const { 
        isLoading, 
        setLoading, 
        getError, 
        setError 
    } = useUI();

    const loading = isLoading('loadProjects');
    const error = getError('loadProjects');

    useEffect(() => {
      const loadProjects = async() => {
        try {
          setLoading('loadProjects', true);
          const data = await fetchProjects();
          setProjects(data);
        } catch (error) { // Log de débogage
          setError('loadProjects', 'Failed to load projects');
        } finally {
          setLoading('loadProjects', false);
        }
      };
      loadProjects();
    }, []);

    if (loading) return <div>Loading projects...</div>;
    if (error) return <div>Error: {error}</div>;

  return (
    <div className={styles['projects-page']}>
      <div className={styles['projects-container']}>
        <div className={styles['projects-header']}>
          <h1>Mes Projets</h1>
        </div>

        <div className={styles['projects-list']}>
          {projects.map((project) => {
            const fullProjectUrl = buildProjectUrl(project.pubUrl);

            return (
              <div
                key={project.id}
                className={styles['project-card']}
              >
                <h3 className={styles['project-name']}>
                  {project.name}
                </h3>
                <div className={styles['project-details']}>
                  <p>Organisation: {project.organisation}</p>
                  <p>Membres: {project.minMember} - {project.maxMember}</p>
                  <p>
                    URL:{' '}
                    <a
                      href={fullProjectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles['project-link']}
                    >
                      {fullProjectUrl}
                    </a>
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => navigate("/projets/configuration")}
          className={styles['floating-add-btn']}
        >
          +
        </button>
      </div>
    </div>
  );
}