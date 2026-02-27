import { useState, useCallback } from 'react';
import { ErrorHandler } from '../utils/errorHandler';

interface LoginFormData {
  userName: string;
  password: string;
}

export function useLoginForm() {
  const [formData, setFormData] = useState<LoginFormData>({
    userName: '',
    password: ''
  });
  
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isValidated, setIsValidated] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const updateField = useCallback((field: keyof LoginFormData, value: string) => {
    // Sanitize input
    const sanitizedValue = ErrorHandler.sanitizeInput(value);
    
    setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
    setIsDirty(true);
    
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    // Real-time validation pour une meilleure UX
    if (isValidated) {
      validateField(field, sanitizedValue);
    }
  }, [fieldErrors, isValidated]);

  const validateField = useCallback((field: keyof LoginFormData, value: string) => {
    const errors = ErrorHandler.validateLoginForm(
      field === 'userName' ? value : formData.userName,
      field === 'password' ? value : formData.password
    );
    
    const fieldError = errors.find(error => error.field === field);
    
    if (fieldError) {
      setFieldErrors(prev => ({ ...prev, [field]: fieldError.message }));
    } else {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [formData]);

  const validateForm = useCallback((): boolean => {
    const errors = ErrorHandler.validateLoginForm(formData.userName, formData.password);
    const newFieldErrors: Record<string, string> = {};
    
    errors.forEach(error => {
      if (error.field) {
        newFieldErrors[error.field] = error.message;
      }
    });
    
    setFieldErrors(newFieldErrors);
    setIsValidated(true);
    
    return errors.length === 0;
  }, [formData]);

  const clearErrors = useCallback(() => {
    setFieldErrors({});
    setIsValidated(false);
  }, []);

  const resetForm = useCallback(() => {
    setFormData({ userName: '', password: '' });
    setFieldErrors({});
    setIsValidated(false);
    setIsDirty(false);
  }, []);

  const hasErrors = Object.keys(fieldErrors).length > 0;
  const isFormValid = !hasErrors && formData.userName.trim() !== '' && formData.password.trim() !== '';

  return {
    formData,
    fieldErrors,
    isValidated,
    isDirty,
    hasErrors,
    isFormValid,
    updateField,
    validateForm,
    validateField,
    clearErrors,
    resetForm
  };
}