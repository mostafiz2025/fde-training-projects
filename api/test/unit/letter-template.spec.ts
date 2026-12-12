import { fillTemplate, LetterValueError } from '../../src/letters/letter-template';

const values = {
  employeeName: 'মোঃ সাইফুল ইসলাম',
  leaveType: 'Casual',
  startDate: '2026-07-05',
  endDate: '2026-07-07',
  workingDays: '3',
  approvalDate: '2026-06-14',
};

describe('letter template', () => {
  it('QA-39 shows the six approved items in the letter', () => {
    const html = fillTemplate(values);
    for (const value of Object.values(values)) expect(html).toContain(value);
  });

  it.each(Object.keys(values))('QA-37 never leaves a placeholder in the letter: blank %s is refused', (key) => {
    expect(() => fillTemplate({ ...values, [key]: '  ' })).toThrow(LetterValueError);
  });

  it('QA-37 never leaves a placeholder in the letter: an unknown or typed one is refused', () => {
    expect(fillTemplate(values)).not.toContain('{{');
    expect(() => fillTemplate(values, 'Dear {{nickname}}')).toThrow(LetterValueError);
    expect(() => fillTemplate({ ...values, employeeName: '{{name}}' })).toThrow(LetterValueError);
  });

  it('escapes values so that a name cannot add markup', () => {
    expect(fillTemplate({ ...values, employeeName: '<b>"A" & B</b>' })).toContain('&lt;b&gt;&quot;A&quot; &amp; B&lt;/b&gt;');
  });
});
