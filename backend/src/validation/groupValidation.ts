import * as yup from 'yup';

// Schéma commun pour les données d'un membre de groupe
const memberDataSchema = yup.object({
  firstName: yup.string()
    .required('Le prénom est requis')
    .min(2, 'Le prénom doit faire au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères'),
  lastName: yup.string()
    .required('Le nom est requis')
    .min(2, 'Le nom doit faire au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères'),
  email: yup.string()
    .required('L\'adresse email est requise')
    .matches(
      /^[a-z]{2}\d{6}@student\.helha\.be$/,
      'L\'email doit être au format "la123456@student.helha.be"'
    ),
  githubName: yup.string()
    .required('Le pseudo GitHub est requis')
    .min(1, 'Le pseudo GitHub ne peut pas être vide')
    .max(39, 'Le pseudo GitHub ne peut pas dépasser 39 caractères')
    .matches(
      /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/,
      'Format de pseudo GitHub invalide'
    )
});

export const createGroupSchema = yup.object({
  body: yup.object({
    memberData: memberDataSchema
  })
});

export const joinGroupSchema = yup.object({
  body: memberDataSchema
});

export const getGroupsByPublicUrlSchema = yup.object({
  params: yup.object({
    publicToken: yup.string()
      .required('Le token public est requis')
      .min(1, 'Le token ne peut pas être vide')
  })
});
