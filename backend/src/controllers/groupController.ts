import { Request, Response, NextFunction } from 'express';
import { GroupService, MemberData } from '../services/groupService';

const groupService = new GroupService();

interface CreateGroupRequest {
    memberData: MemberData;
}

interface JoinGroupRequest extends MemberData {}


export const CreateGroup = async (req: Request<{projectId: string}, {}, CreateGroupRequest>, res: Response, next: NextFunction): Promise<void> => {
    try {
        const projectId = parseInt(req.params.projectId, 10);
        const { memberData } = req.body;

        const result = await groupService.createGroup(projectId, memberData);

        res.status(201).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const JoinGroup = async (req: Request<{projectId: string, groupId: string}, {}, JoinGroupRequest>, res: Response, next: NextFunction): Promise<void> => {
    try {
        const projectId = parseInt(req.params.projectId, 10);
        const groupId = parseInt(req.params.groupId, 10);
        const memberData = req.body;

        const result = await groupService.joinGroup(projectId, groupId, memberData);

        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const GetProjectGroupsByPublicUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { publicToken } = req.params;
        
        const result = await groupService.getProjectGroupsByPublicUrl(publicToken);

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};