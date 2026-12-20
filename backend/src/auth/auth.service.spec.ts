import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

async function setup() {
  const hash = await bcrypt.hash('Password@123', 4);
  const prisma = {
    user: {
      findUnique: jest.fn().mockImplementation(({ where }: { where: { email: string } }) =>
        where.email === 'karim@acmeblooms.test'
          ? {
              id: 'karim',
              name: 'Karim',
              email: where.email,
              role: 'SALESPERSON',
              password: hash,
            }
          : null,
      ),
    },
  };
  const jwt = { signAsync: jest.fn().mockResolvedValue('signed.jwt.token') };
  const service = new AuthService(prisma as unknown as PrismaService, jwt as unknown as JwtService);
  return { jwt, service };
}

describe('AuthService.login', () => {
  it('login_valid: the right password returns a token and the user without a password', async () => {
    const { jwt, service } = await setup();
    const result = await service.login('karim@acmeblooms.test', 'Password@123');
    expect(result.accessToken).toBe('signed.jwt.token');
    expect(result.user).toEqual({
      id: 'karim',
      name: 'Karim',
      email: 'karim@acmeblooms.test',
      role: 'SALESPERSON',
    });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'karim', role: 'SALESPERSON' });
  });

  it('login_wrong_password: a wrong password is 401 and no token', async () => {
    const { jwt, service } = await setup();
    await expect(service.login('karim@acmeblooms.test', 'wrong')).rejects.toThrow(
      new UnauthorizedException('Invalid email or password'),
    );
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('login_unknown_email: an unknown email is 401', async () => {
    const { service } = await setup();
    await expect(service.login('nobody@acmeblooms.test', 'Password@123')).rejects.toThrow(
      new UnauthorizedException('Invalid email or password'),
    );
  });

  it('login_email_case_insensitive: capital letters and surrounding spaces in the email still match', async () => {
    const { service } = await setup();
    const result = await service.login('  Karim@AcmeBlooms.test ', 'Password@123');
    expect(result.user.email).toBe('karim@acmeblooms.test');
  });
});

describe('LoginDto and the signing secret', () => {
  it('login_email_spaces_over_http: the DTO trims surrounding spaces so the email passes validation', async () => {
    const { plainToInstance } = await import('class-transformer');
    const { validate } = await import('class-validator');
    const { LoginDto } = await import('./login.dto');
    const dto = plainToInstance(LoginDto, { email: ' karim@acmeblooms.test ', password: 'x' });
    expect(await validate(dto)).toHaveLength(0);
    expect(dto.email).toBe('karim@acmeblooms.test');
  });

  it('jwt_secret_required: the api refuses to start without JWT_SECRET', async () => {
    const { jwtSecret } = await import('./auth.module');
    expect(() => jwtSecret({})).toThrow('JWT_SECRET is not set');
    expect(jwtSecret({ JWT_SECRET: 's3cret' })).toBe('s3cret');
  });
});
