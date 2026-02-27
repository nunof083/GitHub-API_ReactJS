import * as yup from 'yup';

export const createProjectSchema = yup.object({
  body: yup.object({
    name: yup.string()
      .required('Le nom du projet est requis')
      .min(3, 'Le nom doit faire au moins 3 caractères')
      .max(100, 'Le nom ne peut pas dépasser 100 caractères'),
    minMember: yup.number()
      .required('Le nombre minimum de membres est requis')
      .min(1, 'Au moins 1 membre minimum')
      .integer('Le nombre doit être un entier'),
    maxMember: yup.number()
      .required('Le nombre maximum de membres est requis')
      .min(yup.ref('minMember'), 'Le maximum doit être supérieur ou égal au minimum')
      .integer('Le nombre doit être un entier'),
    organisation: yup.string()
      .required('L\'organisation est requise')
      .min(2, 'L\'organisation doit faire au moins 2 caractères')
  })
});

export const getProjectByIdSchema = yup.object({
  params: yup.object({
    id: yup.number()
      .required('ID du projet requis')
      .positive('L\'ID doit être positif')
      .integer('L\'ID doit être un entier')
      .transform((value, originalValue) => {
        return originalValue === "" ? undefined : Number(originalValue);
      })
  })
});
