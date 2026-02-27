export interface GitHubOrganization {
    id: number;
    login: string;
    name: string;
    description?: string;
    avatar_url?: string;
    html_url?: string;
    type: string;
}

export class Organization {
    constructor(
        public id: number,
        public login: string,
        public name: string,
        public description?: string,
        public avatarUrl?: string,
        public htmlUrl?: string,
        public type?: string
    ) {}

    static fromGitHubOrg(githubOrg: GitHubOrganization): Organization {
        return new Organization(
            githubOrg.id,
            githubOrg.login,
            githubOrg.name || githubOrg.login,
            githubOrg.description,
            githubOrg.avatar_url,
            githubOrg.html_url,
            githubOrg.type
        );
    }
}