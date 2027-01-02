import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('opt-in graphics survive preset changes and reload but never override benchmarks or links',async({page})=>{
  test.setTimeout(100000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const open=async(query='')=>{
    await page.goto(site+query);
    await page.click('#settingsButton');
  };
  const profile=page.locator('#profile'),remember=page.locator('#rememberGraphics');
  const shadows=page.locator('#shadows');
  const custom=async()=>{
    await expect(profile).toHaveValue('custom');
    await expect(page.locator('#filterLevel')).toHaveValue('4');
    await expect(page.locator('#scale')).toHaveValue('0.8');
    await expect(shadows).not.toBeChecked();
    await expect(page.locator('#adaptive')).toBeChecked();
  };
  await open();
  await expect(remember).not.toBeChecked();
  await profile.selectOption('custom');
  await page.locator('#scale').fill('0.8');
  await page.selectOption('#filterLevel','4');
  await page.check('#adaptive');
  await shadows.uncheck();
  await remember.check();
  await profile.selectOption('low');
  await expect(shadows).toBeDisabled();
  await profile.selectOption('custom');
  await custom();
  await open('?qa');
  await expect(remember).toBeHidden();
  await expect(profile).toHaveValue('auto');
  await open('?profile=medium');
  await expect(profile).toHaveValue('medium');
  await open();
  await custom();
  await remember.uncheck();
  await open();
  await expect(profile).toHaveValue('auto');
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('restricted');};});
  await remember.check();
  await profile.selectOption('high');
  await expect(page.locator('#graphicsNote')).toContainText('esta partida');
  await expect(profile).toHaveValue('high');
  expect(errors).toEqual([]);
});
