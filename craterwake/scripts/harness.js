import { fileURLToPath } from 'node:url';
import { startStaticServer } from '../../scripts/static-server.mjs';

export const root = fileURLToPath(new URL('../../', import.meta.url));

export function startServer() {
  return startStaticServer(root);
}
export async function launchBrowser() {
  let chromium;
  try {
    ({ chromium } = await import('playwright-core'));
  } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND')
      return { skip: 'playwright-core unavailable' };
    throw e;
  }
  const options = [{}, { channel: 'chrome' }];
  if (process.env.CRATERWAKE_CHROME)
    options.unshift({ executablePath: process.env.CRATERWAKE_CHROME });
  for (const option of options) {
    try {
      return { browser: await chromium.launch({ headless: true, ...option }) };
    } catch (e) {
      if (
        !/executable doesn't exist|not found|not installed|distribution.*chrome/i.test(
          e.message,
        )
      )
        throw e;
    }
  }
  return {
    skip: 'No Chromium available. Set CRATERWAKE_CHROME or install Chromium.',
  };
}
