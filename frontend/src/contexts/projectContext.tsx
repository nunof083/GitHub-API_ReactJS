import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Group } from '../models/group';
import { Project } from '../models/project';

interface ProjectContextType {
  // État des groupes
  groups: Group[];
  setGroups: (groups: Group[]) => void;
  projectName: string;
  setProjectName: (name: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  
  // État des projets
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  
  // Messages de succès globaux
  successMessage: string | null;
  setSuccessMessage: (message: string | null) => void;
  
  // Actions communes
  clearError: () => void;
  showSuccess: (message: string, duration?: number) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const useProject = (): ProjectContextType => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};

interface ProjectProviderProps {
  children: ReactNode;
}

export const ProjectProvider: React.FC<ProjectProviderProps> = ({ children }) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [projectName, setProjectName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);
  
  const showSuccess = useCallback((message: string, duration: number = 5000) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), duration);
  }, []);

  return (
    <ProjectContext.Provider value={{
      groups,
      setGroups,
      projectName,
      setProjectName,
      loading,
      setLoading,
      error,
      setError,
      projects,
      setProjects,
      successMessage,
      setSuccessMessage,
      clearError,
      showSuccess
    }}>
      {children}
    </ProjectContext.Provider>
  );
};