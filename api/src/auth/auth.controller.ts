import { Body, Controller, Get, HttpCode, Inject, Post, Res } from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import { AppConfig, CONFIG } from '../config';
import { AuthService } from './auth.service';
import { CurrentUser, Public, SESSION_COOKIE, SessionUser } from './session.guard';
import { Describe } from '../openapi/describe';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(CONFIG) private readonly config: AppConfig,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  @Describe({ summary: 'Sign in', success: 200, errors: [401, 403, 422], body: ['email', 'password'], public: true })
  async login(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    const { token, user } = await this.auth.signIn(body);
    response.cookie(SESSION_COOKIE, token, { ...this.cookie(), maxAge: this.config.sessionHours * 3600 * 1000 });
    return user;
  }

  /** Deletes the cookie. A token copied earlier stays valid until it expires. */
  @Post('logout')
  @HttpCode(204)
  @Describe({ summary: 'Sign out', success: 204, errors: [401, 403] })
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(SESSION_COOKIE, this.cookie());
  }

  @Get('me')
  @Describe({ summary: 'Current user and role', success: 200, errors: [401] })
  me(@CurrentUser() { id, name, email, role }: SessionUser) {
    return { id, name, email, role };
  }

  @Post('password')
  @HttpCode(204)
  @Describe({ summary: 'Change my password', success: 204, errors: [401, 403, 422], body: ['current_password', 'new_password'] })
  async changePassword(@CurrentUser() user: SessionUser, @Body() body: unknown): Promise<void> {
    await this.auth.changePassword(user.id, body);
  }

  private cookie(): CookieOptions {
    return { httpOnly: true, sameSite: 'strict', path: '/', secure: this.config.webOrigin.startsWith('https:') };
  }
}
