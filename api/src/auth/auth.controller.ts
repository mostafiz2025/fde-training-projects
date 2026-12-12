import { Body, Controller, Get, HttpCode, Inject, Post, Res } from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import { AppConfig, CONFIG } from '../config';
import { AuthService } from './auth.service';
import { CurrentUser, Public, SESSION_COOKIE, SessionUser } from './session.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(CONFIG) private readonly config: AppConfig,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    const { token, user } = await this.auth.signIn(body);
    response.cookie(SESSION_COOKIE, token, { ...this.cookie(), maxAge: this.config.sessionHours * 3600 * 1000 });
    return user;
  }

  /** Deletes the cookie. A token copied earlier stays valid until it expires. */
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(SESSION_COOKIE, this.cookie());
  }

  @Get('me')
  me(@CurrentUser() { id, name, email, role }: SessionUser) {
    return { id, name, email, role };
  }

  private cookie(): CookieOptions {
    return { httpOnly: true, sameSite: 'strict', path: '/', secure: this.config.webOrigin.startsWith('https:') };
  }
}
