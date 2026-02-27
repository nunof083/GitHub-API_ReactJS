import { AppDataSource } from '../data-source';
import { Project } from "../entity/project";
import { User } from '../entity/user';


export class ProjectRepository {
    private projectRepository = AppDataSource.getRepository(Project);

    async AllProjects() {
        return await this.projectRepository.find({
            select: {
                id: true,
                name: true,
                minMember: true,
                maxMember: true,
                organisation: true,
                pubUrl: true,
                idGroup: true,
                groupCounter: true
            }
        });
    }

    async AllProjectsByUser(userId: number) {
        return await this.projectRepository.createQueryBuilder('project')
            .where('project.userId = :userId', { userId })
            .select([
                'project.id',
                'project.name',
                'project.minMember',
                'project.maxMember',
                'project.organisation',
                'project.pubUrl',
                'project.idGroup',
                'project.groupCounter'
            ])
            .getMany();
    }

    async CreateProject(name: string, minMember: number, maxMember: number, organisation: string, pubUrl: string, idGroup: string, userId?: number) {
        try {
            const projectData: any = {
                name: name,
                minMember: minMember,
                maxMember: maxMember,
                organisation: organisation,
                pubUrl: pubUrl,
                idGroup: idGroup,
                groupCounter: 0
            };

            if (userId) {
                const user = await AppDataSource.getRepository(User).findOneBy({ id: userId });
                if (!user) throw new Error('User not found');
                projectData.user = user;
            }

            const newProject = this.projectRepository.create(projectData);
            return await this.projectRepository.save(newProject);
        } catch (error) {
            throw new Error('Failed to create project: ' + error)
        }
    }

    async GetProjectById(id: number) {
        try {
            const project = await this.projectRepository.findOne({
                where: { id },
                relations: ['user']
            });
            if (!project) {
                throw new Error('Project not found');
            }
            return project;
        } catch (error) {
            throw new Error('Failed to find project: ' + error);
        }
    }

    async GetProjectByPublicUrl(pubUrl: string) {
        try {
            const project = await this.projectRepository.findOneBy({ pubUrl });
            if (!project) {
                throw new Error('Project not found');
            }
            return project;
        } catch (error) {
            throw new Error('Failed to find project: ' + error);
        }
    }

    async CheckProjectNameExists(name: string, userId: number): Promise<boolean> {
        try {
            const project = await this.projectRepository.createQueryBuilder('project')
                .where('project.name = :name', { name })
                .andWhere('project.userId = :userId', { userId })
                .getOne();

            return project !== null;
        } catch (error) {
            throw new Error('Échec de la vérification du nom du projet: ' + error);
        }
    }

    async CheckOrganisationExists(organisation: string): Promise<boolean> {
        try {
            // Ne pas vérifier si c'est "personal" car plusieurs projets peuvent utiliser le compte personnel
            if (organisation === 'personal' || !organisation) {
                return false;
            }

            const project = await this.projectRepository.createQueryBuilder('project')
                .where('project.organisation = :organisation', { organisation })
                .getOne();

            return project !== null;
        } catch (error) {
            throw new Error('Échec de la vérification de l\'organisation: ' + error);
        }
    }

    async incrementGroupCounter(projectId: number): Promise<number> {
        try {
            const project = await this.projectRepository.findOneBy({ id: projectId });
            if (!project) {
                throw new Error('Project not found');
            }

            project.groupCounter += 1;
            await this.projectRepository.save(project);
            
            return project.groupCounter;
        } catch (error) {
            throw new Error('Failed to increment group counter: ' + error);
        }
    }
}