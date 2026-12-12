/** The approval letter as HTML. Plain functions: no database, file or browser. */
export interface LetterValues {
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  workingDays: string;
  approvalDate: string;
}

export const TEMPLATE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  /*FONTS*/
  @page { size: A4; margin: 25mm 22mm; }
  body { font-family: 'Noto Sans', 'Noto Sans Bengali', sans-serif; font-size: 12pt; line-height: 1.6; color: #111; }
  h1 { font-size: 16pt; margin: 0 0 4pt; }
  h2 { font-size: 13pt; margin: 24pt 0 12pt; }
  table { border-collapse: collapse; margin: 12pt 0; }
  th, td { border: 1px solid #999; padding: 6pt 12pt; text-align: left; font-weight: normal; }
  th { font-weight: bold; }
</style>
</head>
<body>
<h1>Acme Textiles</h1>
<p>Approval date: {{approvalDate}}</p>
<h2>Leave approval letter</h2>
<p>Dear {{employeeName}},</p>
<p>Your leave request has been approved.</p>
<table>
  <tr><th>Employee name</th><td>{{employeeName}}</td></tr>
  <tr><th>Leave type</th><td>{{leaveType}}</td></tr>
  <tr><th>Start date</th><td>{{startDate}}</td></tr>
  <tr><th>End date</th><td>{{endDate}}</td></tr>
  <tr><th>Working days</th><td>{{workingDays}}</td></tr>
</table>
<p>Human Resources, Acme Textiles</p>
</body>
</html>`;

export class LetterValueError extends Error {}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

/** Refuses a blank value or a placeholder left over, so no letter can show one. */
export function fillTemplate(values: LetterValues, template = TEMPLATE): string {
  const html = template.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
    const value = (values as unknown as Record<string, string | undefined>)[key];
    if (!value || value.trim() === '') throw new LetterValueError(`No value for ${key}`);
    return escapeHtml(value);
  });
  if (html.includes('{{')) throw new LetterValueError('A placeholder was not filled');
  return html;
}
