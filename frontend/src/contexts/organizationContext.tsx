import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Organization } from '../models/organization';
import { userRepository } from '../repositories/userRepository';

interface OrganizationContextType {
  // État des organisations
  organizations: Organization[];
  setOrganizations: (organizations: Organization[]) => void;
  
  // Actions
  loadUserOrganizations: (userId: number) => Promise<void>;
  clearOrganizations: () => void;
  
  // État de chargement/erreur (optionnel, peut utiliser UIContext à la place)
  loading: boolean;
  error: string | null;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export const useOrganizations = (): OrganizationContextType => {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganizations must be used within an OrganizationProvider');
  }
  return context;
};

interface OrganizationProviderProps {
  children: ReactNode;
}

export const OrganizationProvider: React.FC<OrganizationProviderProps> = ({ children }) => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUserOrganizations = useCallback(async (userId: number) => {
    try {
      setLoading(true);
      setError(null);
  const userOrganizations = await userRepository.fetchUserOrganizations(userId);
      setOrganizations(userOrganizations);
    } catch (err) {
      console.error('Erreur lors du chargement des organisations:', err);
      setError('Impossible de charger vos organisations GitHub. Vérifiez votre token GitHub.');
      setOrganizations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearOrganizations = useCallback(() => {
    setOrganizations([]);
    setError(null);
  }, []);

  return (
    <OrganizationContext.Provider value={{
      organizations,
      setOrganizations,
      loadUserOrganizations,
      clearOrganizations,
      loading,
      error
    }}>
      {children}
    </OrganizationContext.Provider>
  );
};