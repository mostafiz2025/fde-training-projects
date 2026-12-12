/** Needs Chromium and poppler, which the test image provides. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { apply, createWorld, decide, Who, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

function download(who: Who, id: string) {
  return world.as[who]
    .get(`/leave-requests/${id}/letter`)
    .buffer(true)
    .parse((response, done) => {
      const chunks: Buffer[] = [];
      response.on('data', (chunk: Buffer) => chunks.push(chunk));
      response.on('end', () => done(null, Buffer.concat(chunks)));
    });
}

/** Saved beside the coverage report so that the Bangla text can be checked by eye. */
function save(pdf: Buffer): string {
  const folder = join(process.cwd(), 'coverage');
  mkdirSync(folder, { recursive: true });
  const file = join(folder, 'sample-letter.pdf');
  writeFileSync(file, pdf);
  return file;
}

async function approvedRequest(who: Who, start: string, end: string): Promise<string> {
  const id = await apply(world, who, start, end);
  await decide(world, 'manager', id, 'approve').expect(200);
  return id;
}

describe('approval letter', () => {
  let letter: { text: string; fonts: string };

  beforeAll(async () => {
    const id = await approvedRequest('bangla', '2026-07-05', '2026-07-07');
    const response = await download('bangla', id).expect(200);
    expect(response.headers['content-type']).toContain('application/pdf');

    const file = save(response.body);
    letter = {
      fonts: execFileSync('pdffonts', [file], { encoding: 'utf8' }),
      text: execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' }),
    };
  });

  it('QA-36 prints a Bangla name correctly in the letter', () => {
    expect(letter.fonts).toContain('NotoSansBengali');
    expect(letter.text).toMatch(/[ঀ-৿]/);
  });

  it('QA-39 shows the six approved items in the letter', () => {
    const { text } = letter;
    expect(text).toMatch(/Employee name\s+\S/);
    const approvalDate = /Approval date: (\d{4}-\d{2}-\d{2})/.exec(text)?.[1];
    expect(approvalDate).toBeDefined();
    for (const value of ['Casual', '2026-07-05', '2026-07-07']) expect(text).toContain(value);
    expect(text).toMatch(/Working days\s+3/);
  });

  it('QA-37 never leaves a placeholder in the letter', async () => {
    expect(letter.text).not.toContain('{{');
    // A value that looks like a placeholder must stop the letter, not appear in it.
    const id = await approvedRequest('bangla', '2026-07-19', '2026-07-19');
    const where = { id: world.ids.bangla };
    const { name } = await world.prisma.user.findUniqueOrThrow({ where });
    await world.prisma.user.update({ where, data: { name: '{{name}}' } });
    try {
      const response = await world.as.bangla.get(`/leave-requests/${id}/letter`).expect(409);
      expect(response.body.message).toBe('The letter cannot be produced.');
    } finally {
      await world.prisma.user.update({ where, data: { name } });
    }
  });

  it('QA-38 refuses a letter for a request that is not approved', async () => {
    const id = await apply(world, 'employee', '2026-07-05', '2026-07-05');
    await world.as.employee.get(`/leave-requests/${id}/letter`).expect(409);
  });

  it('gives the letter to the requester only', async () => {
    const id = await approvedRequest('employee', '2026-07-12', '2026-07-12');
    await world.as.manager.get(`/leave-requests/${id}/letter`).expect(403);
    await world.as.hr.get(`/leave-requests/${id}/letter`).expect(403);
    await world.as.outsider.get(`/leave-requests/${id}/letter`).expect(404);
  });
});
