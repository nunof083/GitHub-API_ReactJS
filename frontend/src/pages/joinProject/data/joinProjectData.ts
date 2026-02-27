import { Group } from '../../../models/group';
import { groupRepository } from '../../../repositories/groupRepository';

interface ProjectGroupsResponse {
    groups: Group[];
    projectName: string;
    projectId: number;
}

interface MemberData {
    firstName: string;
    lastName: string;
    email: string;
    githubName: string;
    groupPassword?: string;
}

interface CreateGroupData {
    firstName: string;
    lastName: string;
    email: string;
    githubName: string;
}

interface CreateGroupResponse {
    success: boolean;
    group?: Group;
    message?: string;
}

interface JoinGroupResponse {
    success: boolean;
    message?: string;
}

// Récupérer les groupes d'un projet via le token public
export async function fetchProjectGroupsByPublicToken(token: string): Promise<ProjectGroupsResponse> {
    try {
    const response = await groupRepository.fetchProjectGroupsByPublicToken(token);
        return {
            groups: response.groups,
            projectName: response.project.name,
            projectId: response.project.id
        };
    } catch (error: any) {
        console.error('Error fetching project groups by token:', error);
        throw new Error(error?.message || 'Impossible de récupérer les groupes du projet');
    }
}

// Créer un nouveau groupe via le token public
export async function createGroupByPublicToken(
    token: string,
    memberData: MemberData
): Promise<CreateGroupResponse> {
    try {
        const group = await groupRepository.createGroupByPublicToken(
            token,
            memberData
        );
        
        return {
            success: true,
            group: group,
            message: 'Groupe créé avec succès'
        };
    } catch (error: any) {
        console.error('Error creating group by token:', error);
        
        // Gestion d'erreurs spécifiques basée sur le message d'erreur
        let errorMessage = 'Erreur lors de la création du groupe';
        
        if (error?.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error?.message) {
            errorMessage = error.message;
        }
        
        return {
            success: false,
            message: errorMessage
        };
    }
}

// Rejoindre un groupe existant via le token public
export async function joinGroupByPublicToken(
    token: string,
    groupId: string,
    memberData: MemberData
): Promise<JoinGroupResponse> {
    try {
    await groupRepository.joinGroupByPublicToken(token, groupId, memberData);
        
        return {
            success: true,
            message: 'Vous avez rejoint le groupe avec succès'
        };
    } catch (error: any) {
        console.error('Error joining group by token:', error);
        
        // Gestion d'erreurs spécifiques
        let errorMessage = 'Erreur lors de l\'ajout au groupe';
        
        if (error?.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error?.message) {
            errorMessage = error.message;
        }
        
        return {
            success: false,
            message: errorMessage
        };
    }
}

// Créer un groupe avec l'ancienne méthode (pour compatibilité)
export async function createGroup(
    projectId: string,
    memberData: MemberData
): Promise<CreateGroupResponse> {
    try {
    const group = await groupRepository.createGroup(projectId, memberData);
        return {
            success: true,
            group: group,
            message: 'Groupe créé avec succès'
        };
    } catch (error: any) {
        console.error('Error creating group:', error);
        return {
            success: false,
            message: error?.message || 'Erreur lors de la création du groupe'
        };
    }
}

// Rejoindre un groupe avec l'ancienne méthode (pour compatibilité)
export async function joinGroup(
    projectId: string,
    groupId: string,
    memberData: MemberData
): Promise<JoinGroupResponse> {
    try {
    await groupRepository.joinGroup(projectId, groupId, memberData);
        return {
            success: true,
            message: 'Vous avez rejoint le groupe avec succès'
        };
    } catch (error: any) {
        console.error('Error joining group:', error);
        return {
            success: false,
            message: error?.message || 'Erreur lors de l\'ajout au groupe'
        };
    }
}

// Validation de l'email étudiant
export function validateStudentEmail(email: string): boolean {
    const studentEmailRegex = /^la\d{6}@student\.helha\.be$/;
    return studentEmailRegex.test(email);
}

// Validation du nom GitHub
export function validateGithubName(githubName: string): boolean {
    if (!githubName || githubName.length === 0 || githubName.length > 39) {
        return false;
    }
    
    // GitHub username rules: 1-39 characters, alphanumeric plus hyphens and underscores
    // Cannot start or end with hyphen, cannot have consecutive hyphens
    const githubNameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-_]*[a-zA-Z0-9])?$/;
    return githubNameRegex.test(githubName) && !githubName.includes('--');
}

// Validation complète des données de membre
export function validateMemberData(memberData: MemberData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!memberData?.firstName?.trim()) {
        errors.push('Le prénom est requis');
    }

    if (!memberData?.lastName?.trim()) {
        errors.push('Le nom est requis');
    }

    if (!memberData?.email?.trim()) {
        errors.push('L\'email est requis');
    } else if (!validateStudentEmail(memberData.email)) {
        errors.push('L\'email doit être au format la123456@student.helha.be');
    }

    if (!memberData?.githubName?.trim()) {
        errors.push('Le nom GitHub est requis');
    } else if (!validateGithubName(memberData.githubName)) {
        errors.push('Le nom GitHub n\'est pas valide (1-39 caractères, lettres, chiffres, tirets et underscores autorisés, pas de tirets consécutifs)');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// Fonction utilitaire pour formater le nom complet
export function formatFullName(firstName?: string, lastName?: string): string {
    const first = firstName?.trim() || '';
    const last = lastName?.trim() || '';
    return `${first} ${last}`.trim();
}

// Fonction utilitaire pour vérifier si un groupe est complet
export function isGroupFull(group: Group | null | undefined): boolean {
    if (!group || !Array.isArray(group.members)) return false;
    return group.members.length >= (group.maxMembers || 4);
}

// Fonction utilitaire pour obtenir le nombre de places restantes
export function getRemainingSlots(group: Group | null | undefined): number {
    if (!group || !Array.isArray(group.members)) return 0;
    return Math.max(0, (group.maxMembers || 4) - group.members.length);
}

// Fonction utilitaire pour vérifier si un utilisateur est déjà dans un groupe
export function isUserInGroup(groups: Group[] | null | undefined, email: string): boolean {
    if (!Array.isArray(groups) || !email?.trim()) return false;
    return groups.some(group => 
        Array.isArray(group.members) && group.members.some(member => member.email === email)
    );
}

// Fonction utilitaire pour trouver le groupe d'un utilisateur
export function findUserGroup(groups: Group[] | null | undefined, email: string): Group | null {
    if (!Array.isArray(groups) || !email?.trim()) return null;
    return groups.find(group => 
        Array.isArray(group.members) && group.members.some(member => member.email === email)
    ) || null;
}

// Fonction utilitaire pour obtenir les statistiques du projet
export function getProjectStats(groups: Group[] | null | undefined): {
    totalGroups: number;
    totalMembers: number;
    fullGroups: number;
    availableSlots: number;
} {
    if (!Array.isArray(groups) || groups.length === 0) {
        return {
            totalGroups: 0,
            totalMembers: 0,
            fullGroups: 0,
            availableSlots: 0
        };
    }

    const totalGroups = groups.length;
    const totalMembers = groups.reduce((sum, group) => {
        return sum + (Array.isArray(group.members) ? group.members.length : 0);
    }, 0);
    const fullGroups = groups.filter(group => isGroupFull(group)).length;
    const availableSlots = groups.reduce((sum, group) => sum + getRemainingSlots(group), 0);

    return {
        totalGroups,
        totalMembers,
        fullGroups,
        availableSlots
    };
}

// Export des types pour utilisation dans d'autres composants
export type { 
    ProjectGroupsResponse, 
    MemberData, 
    CreateGroupData, 
    CreateGroupResponse, 
    JoinGroupResponse 
};