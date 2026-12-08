 import asyncio
 from playwright.async_api import async_playwright
 
 async def fix_render_database():
     async with async_playwright() as p:
         browser = await p.chromium.launch_persistent_context(
             user_data_dir=r"C:\Users\prash\AppData\Local\BraveSoftware\Brave-Browser\User Data",
             channel="brave",
             headless=False,
             args=["--profile-directory=Default"]
         )
         
         page = await browser.new_page()
         
         print("Navigating to Render dashboard...")
         await page.goto("https://dashboard.render.com/web/srv-db5sih7lot8c7381vv60", wait_until="networkidle")
         await page.wait_for_timeout(3000)
         
         print("Page title:", await page.title())
         await page.screenshot(path="render_dashboard.png")
         
         print("Looking for Environment tab...")
         env_tab = page.locator('text=Environment').first
         if await env_tab.count() > 0:
             await env_tab.click()
             await page.wait_for_timeout(2000)
             print("Clicked Environment tab")
         else:
             print("Environment tab not found, trying alternative selectors...")
             await page.click('a[href*="environment"], button:has-text("Environment"), [data-testid="environment-tab"]')
             await page.wait_for_timeout(2000)
         
         await page.screenshot(path="render_environment.png")
         
         print("Looking for Add Database button...")
         add_db_buttons = [
             'button:has-text("Add Database")',
             'button:has-text("Add PostgreSQL")',
             'a:has-text("Add Database")',
             'a:has-text("Add PostgreSQL")',
             '[data-testid="add-database"]',
             'text=Add Database',
             'text=Add PostgreSQL'
         ]
         
         for selector in add_db_buttons:
             btn = page.locator(selector).first
             if await btn.count() > 0:
                 print(f"Found Add Database button with selector: {selector}")
                 await btn.click()
                 await page.wait_for_timeout(3000)
                 break
         else:
             print("Add Database button not found with standard selectors")
             await page.screenshot(path="render_env_no_add_db.png")
         
         print("Looking for PostgreSQL option...")
         pg_selectors = [
             'button:has-text("PostgreSQL")',
             'text=PostgreSQL',
             '[data-testid="database-type-postgresql"]',
             'option:has-text("PostgreSQL")'
         ]
         
         for selector in pg_selectors:
             pg_btn = page.locator(selector).first
             if await pg_btn.count() > 0:
                 print(f"Found PostgreSQL option with selector: {selector}")
                 await pg_btn.click()
                 await page.wait_for_timeout(2000)
                 break
         
         print("Looking for Create Database button...")
         create_selectors = [
             'button:has-text("Create Database")',
             'button:has-text("Create")',
             'button:has-text("Add")',
             '[data-testid="create-database"]',
             'text=Create Database'
         ]
         
         for selector in create_selectors:
             create_btn = page.locator(selector).first
             if await create_btn.count() > 0:
                 print(f"Found Create button with selector: {selector}")
                 await create_btn.click()
                 await page.wait_for_timeout(5000)
                 break
         
         print("Waiting for database creation...")
         await page.wait_for_timeout(10000)
         await page.screenshot(path="render_db_created.png")
         
         print("Looking for internal database URL...")
         internal_url_selectors = [
             'text=Internal Database URL',
             'text=Internal Connection String',
             '[data-testid="internal-database-url"]',
             'code:has-text("postgresql://")',
             'pre:has-text("postgresql://")'
         ]
         
         internal_url = None
         for selector in internal_url_selectors:
             elem = page.locator(selector).first
             if await elem.count() > 0:
                 text = await elem.text_content()
                 if "postgresql://" in text:
                     internal_url = text.strip()
                     print(f"Found internal URL: {internal_url[:50]}...")
                     break
         
         if not internal_url:
             print("Looking for DATABASE_URL in environment variables...")
             await page.wait_for_timeout(3000)
             db_url_elements = await page.locator('text=postgresql://').all()
             for elem in db_url_elements:
                 text = await elem.text_content()
                 if "postgresql://" in text and "render.com" in text:
                     internal_url = text.strip()
                     print(f"Found internal URL in env vars: {internal_url[:50]}...")
                     break
         
         if internal_url:
             print(f"Successfully found internal database URL!")
             print(f"Full URL: {internal_url}")
             
             print("Updating DATABASE_URL environment variable...")
             db_url_input = page.locator('input[name="DATABASE_URL"], input[placeholder*="DATABASE"], input[value*="postgres"]').first
             if await db_url_input.count() > 0:
                 await db_url_input.fill(internal_url)
                 await page.wait_for_timeout(1000)
                 
                 save_btn = page.locator('button:has-text("Save"), button:has-text("Save Changes"), [data-testid="save"]').first
                 if await save_btn.count() > 0:
                     await save_btn.click()
                     print("Saved DATABASE_URL!")
                     await page.wait_for_timeout(5000)
                 else:
                     print("Save button not found")
             else:
                 print("DATABASE_URL input not found - might need to add new env var")
                 add_env_btn = page.locator('button:has-text("Add Environment Variable"), button:has-text("Add")').first
                 if await add_env_btn.count() > 0:
                     await add_env_btn.click()
                     await page.wait_for_timeout(1000)
                     
                     key_input = page.locator('input[name="key"], input[placeholder*="Key"]').first
                     value_input = page.locator('input[name="value"], input[placeholder*="Value"]').first
                     
                     if await key_input.count() > 0 and await value_input.count() > 0:
                         await key_input.fill("DATABASE_URL")
                         await value_input.fill(internal_url)
                         await page.wait_for_timeout(1000)
                         
                         save_btn = page.locator('button:has-text("Save"), button:has-text("Add")').first
                         if await save_btn.count() > 0:
                             await save_btn.click()
                             print("Added DATABASE_URL as new environment variable!")
                             await page.wait_for_timeout(5000)
         else:
             print("Could not find internal database URL")
             await page.screenshot(path="render_final.png")
         
         print("Done! Check Render dashboard for deployment status.")
         await browser.close()
 
 if __name__ == "__main__":
     asyncio.run(fix_render_database())
