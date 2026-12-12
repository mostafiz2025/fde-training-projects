import { Injectable } from '@nestjs/common';
import { invalid, notFound } from '../common/errors';
import { asFields } from '../common/input';
import { toDateText } from '../domain/dates';
import { PrismaService } from '../prisma.service';

/** Digits in English or Bangla, with spaces or hyphens, and an optional leading plus. */
const PHONE = /^\+?[0-9০-৯][0-9০-৯ -]{5,19}$/;

const PICTURES = [
  { contentType: 'image/png', start: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { contentType: 'image/jpeg', start: [0xff, 0xd8, 0xff] },
];

/** What the file is, judged by its first bytes and not by what the sender calls it. */
function pictureType(data: Buffer): string | undefined {
  return PICTURES.find(({ start }) => start.every((byte, index) => data[index] === byte))?.contentType;
}

/** A person's own details. Nobody reads or changes another person's here. */
@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async read(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { manager: { select: { name: true } }, photo: { select: { userId: true } } },
    });
    return {
      name: user.name,
      email: user.email,
      role: user.role,
      manager: user.manager?.name ?? null,
      department: user.department,
      joining_date: user.joiningDate ? toDateText(user.joiningDate) : null,
      phone: user.phone,
      has_photo: user.photo !== null,
    };
  }

  /** An empty value removes the number. */
  async savePhone(userId: string, body: unknown) {
    const { phone } = asFields(body);
    const value = typeof phone === 'string' ? phone.trim() : undefined;
    if (value === undefined || (value !== '' && !PHONE.test(value))) {
      throw invalid([{ field: 'phone', message: 'Enter a phone number of 6 to 20 digits.' }]);
    }
    await this.prisma.user.update({ where: { id: userId }, data: { phone: value || null } });
    return this.read(userId);
  }

  async savePhoto(userId: string, body: unknown): Promise<void> {
    const contentType = Buffer.isBuffer(body) ? pictureType(body) : undefined;
    if (!contentType) throw invalid([{ field: 'photo', message: 'Choose a PNG or JPEG picture.' }]);
    const picture = { contentType, data: new Uint8Array(body as Buffer) };
    await this.prisma.userPhoto.upsert({ where: { userId }, create: { userId, ...picture }, update: picture });
  }

  async readPhoto(userId: string) {
    const photo = await this.prisma.userPhoto.findUnique({ where: { userId } });
    if (!photo) throw notFound();
    return photo;
  }
}
