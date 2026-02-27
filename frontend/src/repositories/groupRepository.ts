import axios from 'axios';
import { Group } from '../models/group';
import { GroupMember } from '../models/groupMember';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://samvs17.com/api';

export class GroupRepository {
    async fetchProjectGroupsByPublicToken(publicToken: string): Promise<{ groups: Group[]; project: any }> {
        const response = await axios.get(`${API_BASE_URL}/groups/public/${publicToken}/groups`);
        const data = response.data?.data || {};

        const groups = (data.groups || []).map((groupData: any) =>
            new Group(
                groupData.id,
                groupData.name,
                groupData.projectId,
                (groupData.members || []).map((memberData: any) =>
                    new GroupMember(
                        memberData.id,
                        memberData.firstName,
                        memberData.lastName,
                        memberData.email,
                        memberData.githubName,
                        memberData.groupId
                    )
                ),
                groupData.maxMembers
            )
        );

        return {
            groups,
            project: data.project
        };
    }

    async createGroup(
        projectId: string,
        memberData: { firstName: string; lastName: string; email: string; githubName: string }
    ): Promise<Group> {
        const response = await axios.post(`${API_BASE_URL}/groups/project/${projectId}/groups`, {
            memberData
        });

        const data = response.data?.data;

        return new Group(
            data.id,
            data.name,
            data.projectId,
            (data.members || []).map((memberData: any) =>
                new GroupMember(
                    memberData.id,
                    memberData.firstName,
                    memberData.lastName,
                    memberData.email,
                    memberData.githubName,
                    memberData.groupId
                )
            ),
            data.maxMembers
        );
    }

    async createGroupByPublicToken(
        publicToken: string,
        memberData: { firstName: string; lastName: string; email: string; githubName: string }
    ): Promise<Group> {
        const projectInfo = await this.fetchProjectGroupsByPublicToken(publicToken);
        const projectId = projectInfo.project.id;
        return this.createGroup(projectId.toString(), memberData);
    }

    async joinGroup(
        projectId: string,
        groupId: string,
        memberData: { firstName: string; lastName: string; email: string; githubName: string }
    ): Promise<void> {
        await axios.post(`${API_BASE_URL}/groups/project/${projectId}/groups/${groupId}/join`, memberData);
    }

    async joinGroupByPublicToken(
        publicToken: string,
        groupId: string,
        memberData: { firstName: string; lastName: string; email: string; githubName: string }
    ): Promise<void> {
        const projectInfo = await this.fetchProjectGroupsByPublicToken(publicToken);
        const projectId = projectInfo.project.id;
        return this.joinGroup(projectId.toString(), groupId, memberData);
    }
}

export const groupRepository = new GroupRepository();
