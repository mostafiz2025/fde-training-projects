import { Inject, Injectable } from '@nestjs/common';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { AppConfig, CONFIG } from '../config';

const run = promisify(execFile);
const FONT_DIR = resolve(process.cwd(), 'assets/fonts');
const FONTS = [
  ['Noto Sans', 'NotoSans-Regular.ttf'],
  ['Noto Sans Bengali', 'NotoSansBengali-Regular.ttf'],
];

/** Prints HTML with headless Chromium. The fonts are placed inside the page. */
@Injectable()
export class PdfService {
  private fontCss?: Promise<string>;

  constructor(@Inject(CONFIG) private readonly config: AppConfig) {}

  async print(html: string): Promise<Buffer> {
    this.fontCss ??= this.loadFonts();
    const fonts = await this.fontCss;
    const work = await mkdtemp(join(tmpdir(), 'letter-'));
    try {
      const page = join(work, 'letter.html');
      const output = join(work, 'letter.pdf');
      await writeFile(page, html.replace('/*FONTS*/', fonts), 'utf8');
      await run(
        this.config.chromiumPath,
        [
          '--headless',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--no-pdf-header-footer',
          `--user-data-dir=${join(work, 'profile')}`,
          `--print-to-pdf=${output}`,
          pathToFileURL(page).href,
        ],
        { timeout: 30000 },
      );
      return await readFile(output);
    } finally {
      // Only the temporary folder made above.
      await rm(work, { recursive: true, force: true, maxRetries: 3 });
    }
  }

  private async loadFonts(): Promise<string> {
    const faces = FONTS.map(async ([family, file]) => {
      const data = (await readFile(join(FONT_DIR, file))).toString('base64');
      return `@font-face { font-family: '${family}'; src: url(data:font/ttf;base64,${data}) format('truetype'); }`;
    });
    return (await Promise.all(faces)).join('\n');
  }
}
