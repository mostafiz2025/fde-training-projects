import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Describe } from '../openapi/describe';

@Controller('leave-types')
export class LeaveTypesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Describe({ summary: 'Leave types', success: 200, errors: [401] })
  async list() {
    const types = await this.prisma.leaveType.findMany({ orderBy: { name: 'asc' } });
    return types.map(({ id, name, yearlyAllowance }) => ({ id, name, yearly_allowance: yearlyAllowance }));
  }
}
