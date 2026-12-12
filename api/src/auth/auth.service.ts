import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { invalid, unauthorized } from '../common/errors';
import { asFields, requireText } from '../common/input';
import { FieldError } from '../domain/messages';
import { PrismaService } from '../prisma.service';

/** Compared when no account exists, so both failures take about as long. */
const NO_ACCOUNT_HASH = bcrypt.hashSync('no account has this password', 10);

/** bcrypt reads only the first 72 bytes, so a longer password is refused rather than cut. */
function refuseWeak(current: string, next: string): void {
  const refuse = (message: string) => invalid([{ field: 'new_password', message }]);
  if (next.length < 8) throw refuse('Use at least 8 characters.');
  if (Buffer.byteLength(next) > 72) throw refuse('Use a shorter password.');
  if (next === current) throw refuse('Choose a password different from the current one.');
}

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

  /** Needs the current password, so that an unattended session cannot take the account over. */
  async changePassword(userId: string, body: unknown): Promise<void> {
    const fields = asFields(body);
    const errors: FieldError[] = [];
    requireText(fields, 'current_password', 'Enter your current password.', errors);
    requireText(fields, 'new_password', 'Enter a new password.', errors);
    if (errors.length > 0) throw invalid(errors);
    const current = String(fields.current_password);
    const next = String(fields.new_password);
    refuseWeak(current, next);

    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await bcrypt.compare(current, user.passwordHash))) {
      throw invalid([{ field: 'current_password', message: 'The current password is wrong.' }]);
    }
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  }
}
