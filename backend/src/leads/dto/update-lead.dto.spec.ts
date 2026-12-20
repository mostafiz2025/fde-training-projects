import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { UpdateLeadDto } from './update-lead.dto';

const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
const check = (body: unknown) => pipe.transform(body, { type: 'body', metatype: UpdateLeadDto });

describe('UpdateLeadDto', () => {
  it('status_not_editable: status is not accepted by the general update', async () => {
    await expect(check({ status: 'WON' })).rejects.toThrow(BadRequestException);
  });

  it('edit_fields_accepted: every editable field is accepted', async () => {
    const body = {
      customerName: 'Rina',
      phone: '01711-000000',
      source: 'WEBSITE',
      note: 'call back',
      expectedAmount: '1200.50',
      assignedToId: '7d49e5f2-e89f-43e4-b976-702d257bf49f',
    };
    await expect(check(body)).resolves.toMatchObject({ customerName: 'Rina', source: 'WEBSITE' });
  });

  it('edit_amount_decimal_only: an amount with three decimals or a letter is refused', async () => {
    await expect(check({ expectedAmount: '10.123' })).rejects.toThrow(BadRequestException);
    await expect(check({ expectedAmount: '1e5' })).rejects.toThrow(BadRequestException);
  });

  it('edit_source_must_be_known: an unknown source is refused', async () => {
    await expect(check({ source: 'RADIO' })).rejects.toThrow(BadRequestException);
  });

  it('edit_blank_name_refused: an empty customer name is refused', async () => {
    await expect(check({ customerName: '' })).rejects.toThrow(BadRequestException);
  });
});
