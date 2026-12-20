import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from './users.service';

describe('UsersService.list', () => {
  it('users_owner_ok: lists users and never selects the password', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const service = new UsersService({ user: { findMany } } as unknown as PrismaService);
    await service.list();
    const query = findMany.mock.calls[0][0];
    expect(query.select).not.toHaveProperty('password');
    expect(query.select).toEqual({
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    });
  });
});
