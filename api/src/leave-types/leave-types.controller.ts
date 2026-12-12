import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('leave-types')
export class LeaveTypesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const types = await this.prisma.leaveType.findMany({ orderBy: { name: 'asc' } });
    return types.map(({ id, name, yearlyAllowance }) => ({ id, name, yearly_allowance: yearlyAllowance }));
  }
}
