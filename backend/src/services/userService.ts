import { UserRepository } from '../repositories/userRepository';
import { User } from '../entity/user';
import { ServiceError } from '../errors/serviceError';

export class UserService {
  private repo: UserRepository;

  constructor(repo?: UserRepository) {
    this.repo = repo ?? new UserRepository();
  }

  async authenticate(userName?: string, password?: string) {
    if (!userName || !password) {
      throw new ServiceError('User name and password are required', 400);
    }

    const user: User | null = await this.repo.authenticateUser(userName, password);

    if (!user) {
      throw new ServiceError('Invalid credentials', 401);
    }

    return {
      id: user.id,
      userName: user.userName,
      token: user.token
    };
  }
}
