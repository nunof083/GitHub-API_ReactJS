import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface LoadingState {
  [key: string]: boolean;
}

interface ErrorState {
  [key: string]: string | null;
}

interface UIContextType {
  // États de chargement multiples (par page/action)
  loadingStates: LoadingState;
  setLoading: (key: string, loading: boolean) => void;
  isLoading: (key: string) => boolean;
  
  // États d'erreur multiples
  errorStates: ErrorState;
  setError: (key: string, error: string | null) => void;
  getError: (key: string) => string | null;
  clearError: (key: string) => void;
  clearAllErrors: () => void;
  
  // Messages de succès globaux
  successMessage: string | null;
  showSuccess: (message: string, duration?: number) => void;
  clearSuccess: () => void;
  
  // États de modal/dialog
  modalStates: { [key: string]: boolean };
  openModal: (key: string) => void;
  closeModal: (key: string) => void;
  toggleModal: (key: string) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const useUI = (): UIContextType => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};

interface UIProviderProps {
  children: ReactNode;
}

export const UIProvider: React.FC<UIProviderProps> = ({ children }) => {
  const [loadingStates, setLoadingStates] = useState<LoadingState>({});
  const [errorStates, setErrorStates] = useState<ErrorState>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [modalStates, setModalStates] = useState<{ [key: string]: boolean }>({});

  const setLoading = useCallback((key: string, loading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: loading
    }));
  }, []);

  const isLoading = useCallback((key: string): boolean => {
    return loadingStates[key] || false;
  }, [loadingStates]);

  const setError = useCallback((key: string, error: string | null) => {
    setErrorStates(prev => ({
      ...prev,
      [key]: error
    }));
  }, []);

  const getError = useCallback((key: string): string | null => {
    return errorStates[key] || null;
  }, [errorStates]);

  const clearError = useCallback((key: string) => {
    setErrorStates(prev => ({
      ...prev,
      [key]: null
    }));
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrorStates({});
  }, []);

  const showSuccess = useCallback((message: string, duration: number = 5000) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), duration);
  }, []);

  const clearSuccess = useCallback(() => setSuccessMessage(null), []);

  const openModal = useCallback((key: string) => {
    setModalStates(prev => ({
      ...prev,
      [key]: true
    }));
  }, []);

  const closeModal = useCallback((key: string) => {
    setModalStates(prev => ({
      ...prev,
      [key]: false
    }));
  }, []);

  const toggleModal = useCallback((key: string) => {
    setModalStates(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  }, []);

  return (
    <UIContext.Provider value={{
      loadingStates,
      setLoading,
      isLoading,
      errorStates,
      setError,
      getError,
      clearError,
      clearAllErrors,
      successMessage,
      showSuccess,
      clearSuccess,
      modalStates,
      openModal,
      closeModal,
      toggleModal
    }}>
      {children}
    </UIContext.Provider>
  );
};