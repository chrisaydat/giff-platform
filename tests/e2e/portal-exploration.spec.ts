import { expect, test, type Page } from '@playwright/test';

function pathRegex(pathname: string) {
  return new RegExp(`${pathname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
}

async function navigateFromSidebar(page: Page, label: string, heading: string, pathname: string) {
  await page.locator('aside').getByRole('link', { name: label, exact: true }).click();
  await expect(page).toHaveURL(pathRegex(pathname));
  await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
}

test('maps the recorded portal exploration onto the available in-repo member and executive flows', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(pathRegex('/dashboard'));
  await expect(page.getByRole('heading', { name: 'Executive Overview', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Support', exact: true })).toBeVisible();

  await navigateFromSidebar(page, 'Membership', 'Membership Management', '/membership');

  await page.getByPlaceholder('Search name, company, ID...').fill('Kofi');
  await page.locator('select').first().selectOption('Expired');
  await expect(page.getByText('1 result')).toBeVisible();

  const kofiRow = page.locator('tbody tr').filter({ hasText: 'Kofi Mensah' });
  await expect(kofiRow).toHaveCount(1);
  await kofiRow.click();

  await expect(page).toHaveURL(pathRegex('/membership/GIFF-0005'));
  await expect(page.getByRole('heading', { name: 'Kofi Mensah', exact: true })).toBeVisible();
  await expect(page.getByText('ACTIVE STANDING')).toBeVisible();

  await page.locator('.breadcrumb').getByRole('link', { name: 'Membership', exact: true }).click();
  await expect(page).toHaveURL(pathRegex('/membership'));
  await expect(page.getByRole('heading', { name: 'Membership Management', exact: true })).toBeVisible();

  await navigateFromSidebar(page, 'Accounts', 'Financial Overview', '/accounts');
  await expect(page.getByText('CONSOLIDATED NET BALANCE')).toBeVisible();

  await navigateFromSidebar(page, 'HR', 'Workforce Operations', '/hr');
  await page.getByRole('button', { name: 'Add New Staff Member', exact: true }).click();

  const addStaffModal = page.locator('.modal').filter({ hasText: 'Add New Staff Member' });
  await expect(addStaffModal).toBeVisible();
  await addStaffModal.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(addStaffModal).toBeHidden();

  await navigateFromSidebar(page, 'Audit', 'Traceability Console', '/audit');

  const failedAuthenticationRow = page.locator('.event-row').filter({ hasText: 'Failed Authentication' });
  await expect(failedAuthenticationRow).toHaveCount(1);
  await failedAuthenticationRow.click();

  await expect(page.getByText('EVT-8827-2C5E')).toBeVisible();
  await expect(page.getByText('Unidentified Actor', { exact: true })).toBeVisible();

  await navigateFromSidebar(page, 'Settings', 'System Administration', '/settings');
  await page.getByRole('button', { name: 'Security Integrations', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Review Audit Trail', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Review Audit Trail', exact: true }).click();

  await expect(page).toHaveURL(pathRegex('/audit'));
  await expect(page.getByRole('heading', { name: 'Traceability Console', exact: true })).toBeVisible();

  await navigateFromSidebar(page, 'Dashboard', 'Executive Overview', '/dashboard');
  await expect(page.getByText('Priority Docket')).toBeVisible();
});
