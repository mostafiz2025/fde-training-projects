/** A person's own profile: work details, phone number and photo. */
import { createWorld, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
  await world.prisma.user.update({
    where: { id: world.ids.employee },
    data: { department: 'Sewing', joiningDate: new Date('2022-05-08') },
  });
});
afterAll(() => world.app.close());

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const sendPhoto = (data: Buffer, type = 'image/png') => world.as.employee.post('/profile/photo').set('Content-Type', type).send(data);

describe('profile', () => {
  it('shows my work details, and no password', async () => {
    const response = await world.as.employee.get('/profile').expect(200);
    expect(response.body).toMatchObject({
      manager: 'Karim Uddin',
      department: 'Sewing',
      joining_date: '2022-05-08',
      phone: null,
      has_photo: false,
    });
    expect(response.text).not.toMatch(/password/i);
  });

  it.each(['01712-345678', '+880 1712 345678', '০১৭১২৩৪৫৬৭৮'])('QA-72 saves my own phone number %s', async (phone) => {
    const response = await world.as.employee.post('/profile').send({ phone }).expect(200);
    expect(response.body.phone).toBe(phone);
  });

  it('removes the number when it is left empty', async () => {
    const response = await world.as.employee.post('/profile').send({ phone: '  ' }).expect(200);
    expect(response.body.phone).toBeNull();
  });

  it.each(['abc', '12', '1'.repeat(30), 5, undefined])('QA-73 refuses a phone number that is not one: %s', async (phone) => {
    const response = await world.as.employee.post('/profile').send({ phone }).expect(422);
    expect(response.body.errors[0].field).toBe('phone');
  });

  it('QA-74 keeps my photo and shows it only to me', async () => {
    await world.as.employee.get('/profile/photo').expect(404);
    await sendPhoto(PNG).expect(204);
    await sendPhoto(JPEG, 'image/jpeg').expect(204);
    const response = await world.as.employee.get('/profile/photo').expect(200);
    expect(response.headers['content-type']).toBe('image/jpeg');
    expect(Buffer.compare(response.body, JPEG)).toBe(0);
    await world.as.manager.get('/profile/photo').expect(404);
    await world.anonymous().get('/profile/photo').expect(401);
  });

  it.each([
    ['a text file called a picture', Buffer.from('<svg onload=alert(1)>')],
    ['an empty file', Buffer.alloc(0)],
    ['a picture over 1 MB', Buffer.concat([PNG, Buffer.alloc(1024 * 1024)])],
  ])('QA-75 refuses a file that is not a small picture: %s', async (_name, data) => {
    await sendPhoto(data).expect(422);
  });
});
