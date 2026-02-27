import * as yup from 'yup';

export const loginSchema = yup.object({
  body: yup.object({
    userName: yup.string()
      .required('Le nom d\'utilisateur est requis')
      .min(3, 'Le nom d\'utilisateur doit faire au moins 3 caractères')
      .max(50, 'Le nom d\'utilisateur ne peut pas dépasser 50 caractères'),
    password: yup.string()
      .required('Le mot de passe est requis')
      .min(5, 'Le mot de passe doit faire au moins 5 caractères')
  })
});
