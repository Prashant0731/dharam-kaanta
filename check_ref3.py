import asyncio
import sys
from playwright.async_api import async_playwright

async def check_reference():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        page = await browser.new_page()
        
        print("Navigating to Gemini share link...")
        await page.goto("https://gemini.google.com/share/fd67d27abc1e2e3ad20657a740117d99?skid=51e6a5d0-c188-4af9-bc36-b62be9b9620c", wait_until="networkidle")
        await page.wait_for_timeout(20000)
        
        title = await page.title()
        print("Page title:", title.encode("ascii", "ignore").decode())
        print("URL:", page.url)
        
        await page.screenshot(path="reference_screenshot3.png", full_page=True)
        print("Screenshot saved")
        
        # Try to find content by looking for specific patterns
        body_text = await page.locator("body").text_content()
        if body_text:
            print("Body text length:", len(body_text))
            # Save to file for analysis
            with open("page_content.txt", "w", encoding="utf-8") as f:
                f.write(body_text)
            print("Full content saved to page_content.txt")
        
        await browser.close()

if __name__ == "__main__":
    asyncio.run(check_reference())
