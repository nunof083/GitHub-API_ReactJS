import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLoginForm } from "../../hooks/useLoginForm";
import { ErrorHandler, LoginError } from "../../utils/errorHandler";
import Login from "./login";
import FormField from "./components/FormField/FormField";
import LoadingButton from "./components/LoadingButton/LoadingButton";
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage";
import styles from './styles/login_page.module.scss';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { formData, fieldErrors, validateForm, updateField, clearErrors } = useLoginForm();
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState<LoginError | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setGeneralError(null);
    clearErrors();
    
    // Validate form
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const result = await Login({ 
        userName: formData.userName, 
        password: formData.password 
      });

      if (result.success && result.user && result.token) {
        login(result.user, result.token);
        navigate("/projets", { replace: true });
      } else {
        const error = ErrorHandler.mapLoginError(result);
        setGeneralError(error);
      }
    } catch (error: any) {
      // Gestion spécifique des erreurs Axios
      if (error.response) {
        // Le serveur a répondu avec un code d'erreur
        const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 429: // Too Many Requests
            setGeneralError({
              type: 'validation',
              message: 'Trop de tentatives de connexion. Veuillez attendre avant de réessayer.'
            });
            break;
          case 401: // Unauthorized
            setGeneralError({
              type: 'validation',
              message: "Nom d'utilisateur ou mot de passe incorrect"
            });
            break;
          case 403: // Forbidden
            setGeneralError({
              type: 'validation',
              message: 'Accès refusé. Votre compte pourrait être temporairement bloqué.'
            });
            break;
          case 500: // Internal Server Error
            setGeneralError({
              type: 'server',
              message: 'Erreur du serveur. Réessayez dans quelques instants.'
            });
            break;
          default:
            // Si on a un message dans data, on l'utilise
            if (data?.message) {
              const mappedError = ErrorHandler.mapLoginError({ success: false, message: data.message });
              setGeneralError(mappedError);
            } else {
              setGeneralError({
                type: 'validation',
                message: "Nom d'utilisateur ou mot de passe incorrect"
              });
            }
        }
      } else if (error.request) {
        // Erreur réseau - pas de réponse du serveur
        setGeneralError({
          type: 'network',
          message: 'Problème de connexion. Vérifiez votre connexion internet.'
        });
      } else {
        // Autre erreur
        setGeneralError({
          type: 'network',
          message: 'Problème de connexion. Vérifiez votre connexion internet.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCloseError = () => {
    setGeneralError(null);
  };

  return (
    <div className={styles['login-page']}>
      <div className={styles['login-card']}>
        <h1 className={styles['login-title']}>
          Connexion
        </h1>
        
        <form onSubmit={handleSubmit} className={styles['login-form']}>
          <FormField
            label="Nom d'utilisateur"
            type="text"
            value={formData.userName}
            onChange={(value) => updateField('userName', value)}
            placeholder="votre-nom-utilisateur"
            required
            error={fieldErrors.userName}
            disabled={loading}
          />
          
          <FormField
            label="Mot de passe"
            type="password"
            value={formData.password}
            onChange={(value) => updateField('password', value)}
            placeholder="••••••••"
            required
            error={fieldErrors.password}
            disabled={loading}
          />

          {generalError && (
            <ErrorMessage
              message={generalError.message}
              type={generalError.type === 'validation' ? 'warning' : 'error'}
              onClose={handleCloseError}
            />
          )}
          
          <LoadingButton
            type="submit"
            loading={loading}
            loadingText="Connexion en cours..."
          >
            Se connecter
          </LoadingButton>
        </form>
      </div>
    </div>
  );
}