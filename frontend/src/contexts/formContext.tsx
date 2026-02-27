import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface MemberFormData {
  firstName: string;
  lastName: string;
  email: string;
  githubName: string;
  groupPassword: string;
}

interface ProjectFormData {
  projectName: string;
  groupIdentifier: string;
  minMembers: string;
  maxMembers: string;
  selectedOrganization: string;
  uniqueUrl: string;
  showUrl: boolean;
}

interface FormContextType {
  // Données des formulaires
  memberForm: MemberFormData;
  projectForm: ProjectFormData;
  
  // Actions pour formulaire membre
  updateMemberField: (field: keyof MemberFormData, value: string) => void;
  resetMemberForm: () => void;
  validateMemberForm: () => boolean;
  isMemberFormValid: boolean;
  
  // Actions pour formulaire projet
  updateProjectField: (field: keyof ProjectFormData, value: string | boolean) => void;
  resetProjectForm: () => void;
  validateProjectForm: () => boolean;
  isProjectFormValid: boolean;
  
  // Validation email spécifique HELHa
  validateEmail: (email: string) => boolean;
  generateUniqueUrl: () => string;
}

const initialMemberForm: MemberFormData = {
  firstName: '',
  lastName: '',
  email: '',
  githubName: '',
  groupPassword: ''
};

const initialProjectForm: ProjectFormData = {
  projectName: '',
  groupIdentifier: 'groupe-###',
  minMembers: '',
  maxMembers: '',
  selectedOrganization: '',
  uniqueUrl: '',
  showUrl: false
};

const FormContext = createContext<FormContextType | undefined>(undefined);

export const useForm = (): FormContextType => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useForm must be used within a FormProvider');
  }
  return context;
};

interface FormProviderProps {
  children: ReactNode;
}

export const FormProvider: React.FC<FormProviderProps> = ({ children }) => {
  const [memberForm, setMemberForm] = useState<MemberFormData>(initialMemberForm);
  const [projectForm, setProjectForm] = useState<ProjectFormData>(initialProjectForm);
  const [isMemberFormValid, setIsMemberFormValid] = useState(false);
  const [isProjectFormValid, setIsProjectFormValid] = useState(false);

  // Actions pour formulaire membre
  const updateMemberField = useCallback((field: keyof MemberFormData, value: string) => {
    setMemberForm(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const resetMemberForm = useCallback(() => {
    setMemberForm(initialMemberForm);
    setIsMemberFormValid(false);
  }, []);

  const validateEmail = useCallback((email: string): boolean => {
    const emailRegex = /^[a-z]{2}\d{6}@student\.helha\.be$/;
    return emailRegex.test(email);
  }, []);

  const validateMemberForm = useCallback((): boolean => {
    const isValid = 
      memberForm.firstName.trim() !== '' &&
      memberForm.lastName.trim() !== '' &&
      validateEmail(memberForm.email) &&
      memberForm.githubName.trim() !== '' &&
      memberForm.groupPassword.trim().length >= 4;

    setIsMemberFormValid(isValid);
    return isValid;
  }, [memberForm, validateEmail]);

  // Actions pour formulaire projet
  const updateProjectField = useCallback((field: keyof ProjectFormData, value: string | boolean) => {
    setProjectForm(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const resetProjectForm = useCallback(() => {
    setProjectForm(initialProjectForm);
    setIsProjectFormValid(false);
  }, []);

  const validateProjectForm = useCallback((): boolean => {
    const minMembersNum = parseInt(projectForm.minMembers);
    const maxMembersNum = parseInt(projectForm.maxMembers);
    
    const isValid = 
      projectForm.projectName.trim() !== '' &&
      projectForm.selectedOrganization !== '' &&
      !isNaN(minMembersNum) && minMembersNum > 0 &&
      !isNaN(maxMembersNum) && maxMembersNum > 0 &&
      minMembersNum <= maxMembersNum;
    
    setIsProjectFormValid(isValid);
    return isValid;
  }, [projectForm]);

  const generateUniqueUrl = useCallback((): string => {
    const randomId = Math.random().toString(36).substring(2, 15) +
                     Math.random().toString(36).substring(2, 15);
    const baseUrl = window.location.origin;
    return `${baseUrl}/jointproject/${randomId}`;
  }, []);

  return (
    <FormContext.Provider value={{
      memberForm,
      projectForm,
      updateMemberField,
      resetMemberForm,
      validateMemberForm,
      isMemberFormValid,
      updateProjectField,
      resetProjectForm,
      validateProjectForm,
      isProjectFormValid,
      validateEmail,
      generateUniqueUrl
    }}>
      {children}
    </FormContext.Provider>
  );
};