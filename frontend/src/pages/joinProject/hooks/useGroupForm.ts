import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from '../../../contexts/formContext';
import { useUI } from '../../../contexts/uiContext';

type GroupFormType = 'create' | 'join';

export function useGroupForm(type: GroupFormType) {
    const { token, groupId } = useParams<{ token: string; groupId: string }>();
    const navigate = useNavigate();
    
    const {
        memberForm,
        updateMemberField,
        validateMemberForm,
        validateEmail,
        resetMemberForm
    } = useForm();
    
    const {
        isLoading,
        setLoading,
        getError,
        setError,
        clearError
    } = useUI();

    const actionKey = type === 'create' ? 'createGroup' : 'joinGroup';
    const loading = isLoading(actionKey);
    const error = getError(actionKey);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        updateMemberField(name as keyof typeof memberForm, value);
    };

    const validateForm = () => {
        if (!token) {
            setError(actionKey, 'Token invalide');
            return false;
        }

        if (type === 'join' && !groupId) {
            setError(actionKey, 'ID de groupe invalide');
            return false;
        }

        if (!validateEmail(memberForm.email)) {
            setError(actionKey, 'Le format de l\'email doit être : ab123456@student.helha.be');
            return false;
        }

        const minPasswordLength = type === 'create' ? 4 : 1;
        if (memberForm.groupPassword.trim().length < minPasswordLength) {
            const message = type === 'create' 
                ? 'Le mot de passe du groupe doit contenir au moins 4 caractères'
                : 'Le mot de passe du groupe est requis';
            setError(actionKey, message);
            return false;
        }

        if (!validateMemberForm()) {
            setError(actionKey, 'Veuillez remplir tous les champs');
            return false;
        }

        return true;
    };

    const handleSuccess = () => {
        resetMemberForm();
        const message = type === 'create' 
            ? 'Groupe créé avec succès !' 
            : 'Vous avez rejoint le groupe avec succès !';
        
        navigate(`/jointproject/${token}`, { state: { message } });
    };

    const handleError = (error: any) => {
        const message = type === 'create' 
            ? 'Erreur lors de la création du groupe'
            : 'Erreur lors de l\'ajout au groupe';
        
        setError(actionKey, message);
        console.error(`Error ${type}ing group:`, error);
    };

    const handleBack = () => {
        navigate(`/jointproject/${token}`);
    };

    return {
        token,
        groupId,
        memberForm,
        loading,
        error,
        actionKey,
        handleInputChange,
        validateForm,
        handleSuccess,
        handleError,
        handleBack,
        setLoading,
        clearError,
        setError
    };
}