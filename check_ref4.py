import asyncio
import sys
from playwright.async_api import async_playwright

async def check_reference():
    async with async_playwright() as p:
        # Use persistent context with Brave profile
        browser = await p.chromium.launch_persistent_context(
            user_data_dir=r'C:\Users\prash\AppData\Local\BraveSoftware\Brave-Browser\User Data',
            channel='brave',
            headless=False,
            args=['--profile-directory=Default']
        )
        page = await browser.new_page()
        
        print('Navigating to Gemini share link...')
        await page.goto('https://gemini.google.com/share/fd67d27abc1e2e3ad20657a740117d99?skid=51e6a5d0-c188-4af9-bc36-b62be9b9620c', wait_until='networkidle')
        await page.wait_for_timeout(20000)
        
        title = await page.title()
        print('Page title:', title.encode('ascii', 'ignore').decode())
        print('URL:', page.url)
        
        await page.screenshot(path='reference_screenshot4.png', full_page=True)
        print('Screenshot saved')
        
        body_text = await page.locator('body').text_content()
        if body_text:
            print('Body text length:', len(body_text))
            with open('page_content4.txt', 'w', encoding='utf-8') as f:
                f.write(body_text)
            print('Full content saved to page_content4.txt')
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(check_reference())
