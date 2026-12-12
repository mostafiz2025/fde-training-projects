import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { invalid, unauthorized } from '../common/errors';
import { asFields, requireText } from '../common/input';
import { FieldError } from '../domain/messages';
import { PrismaService } from '../prisma.service';

/** Compared when no account exists, so both failures take about as long. */
const NO_ACCOUNT_HASH = bcrypt.hashSync('no account has this password', 10);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async signIn(body: unknown) {
    const fields = asFields(body);
    const errors: FieldError[] = [];
    const email = requireText(fields, 'email', 'Enter your email.', errors);
    requireText(fields, 'password', 'Enter your password.', errors);
    if (errors.length > 0) throw invalid(errors);

    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    const matches = await bcrypt.compare(String(fields.password), user?.passwordHash ?? NO_ACCOUNT_HASH);
    if (!user || !matches) throw unauthorized('The email or password is wrong.');
    return {
      token: await this.jwt.signAsync({ sub: user.id }),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
