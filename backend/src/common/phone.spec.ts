import { normalizePhone, phoneSearchPart } from './phone';

describe('normalizePhone', () => {
  it('normalize_dashed: 01711-000000 becomes +8801711000000', () => {
    expect(normalizePhone('01711-000000')).toBe('+8801711000000');
  });

  it('normalize_plain: 01711000000 becomes +8801711000000', () => {
    expect(normalizePhone('01711000000')).toBe('+8801711000000');
  });

  it('normalize_international: +8801711000000 stays +8801711000000', () => {
    expect(normalizePhone('+8801711000000')).toBe('+8801711000000');
  });

  it('normalize_spaces: spaces and brackets are ignored', () => {
    expect(normalizePhone(' +880 (1711) 000 000 ')).toBe('+8801711000000');
  });

  it('normalize_without_prefix: 1711000000 is accepted', () => {
    expect(normalizePhone('1711000000')).toBe('+8801711000000');
  });

  it('all three formats give the same stored number', () => {
    const formats = ['01711-000000', '01711000000', '+8801711000000'];
    expect(new Set(formats.map((f) => normalizePhone(f))).size).toBe(1);
  });

  it.each(['abc123', '', '0171100', '+8801011000000', '0171100000000'])(
    'normalize_invalid: %p is refused',
    (value) => {
      expect(normalizePhone(value)).toBeNull();
    },
  );

  it('normalize_invalid: a non-string is refused', () => {
    expect(normalizePhone(undefined as unknown as string)).toBeNull();
  });
});

describe('phoneSearchPart', () => {
  it('drops the leading 0', () => expect(phoneSearchPart('01711')).toBe('1711'));
  it('drops the +880 prefix', () => expect(phoneSearchPart('+8801711')).toBe('1711'));
  it('keeps plain digits', () => expect(phoneSearchPart('1711')).toBe('1711'));
  it('returns empty for a name', () => expect(phoneSearchPart('Rina')).toBe(''));
});
