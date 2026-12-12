import { Body, Controller, Get, HttpCode, Post, Res, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { Describe } from '../openapi/describe';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  @Describe({ summary: 'My profile', success: 200, errors: [401] })
  read(@CurrentUser() user: SessionUser) {
    return this.profile.read(user.id);
  }

  @Post()
  @HttpCode(200)
  @Describe({ summary: 'Change my phone number', success: 200, errors: [401, 403, 422], body: ['phone'] })
  savePhone(@CurrentUser() user: SessionUser, @Body() body: unknown) {
    return this.profile.savePhone(user.id, body);
  }

  @Get('photo')
  @Describe({ summary: 'My photo', success: 200, errors: [401, 404] })
  async readPhoto(@CurrentUser() user: SessionUser, @Res({ passthrough: true }) response: Response) {
    const photo = await this.profile.readPhoto(user.id);
    response.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
    return new StreamableFile(photo.data, { type: photo.contentType });
  }

  @Post('photo')
  @HttpCode(204)
  @Describe({ summary: 'Change my photo: PNG or JPEG, at most 1 MB', success: 204, errors: [401, 403, 422], picture: true })
  async savePhoto(@CurrentUser() user: SessionUser, @Body() body: unknown): Promise<void> {
    await this.profile.savePhoto(user.id, body);
  }
}
