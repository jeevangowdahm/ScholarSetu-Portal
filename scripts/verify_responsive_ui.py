import asyncio
import os
from playwright.async_api import async_playwright

ARTIFACT_DIR = "C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7"

PAGES_TO_TEST = [
    {"name": "landing", "url": "http://localhost:5173/"},
    {"name": "discovery", "url": "http://localhost:5173/scholarships"},
    {"name": "dashboard", "url": "http://localhost:5173/dashboard"},
    {"name": "applications", "url": "http://localhost:5173/applications"},
    {"name": "vault", "url": "http://localhost:5173/vault"},
    {"name": "eligibility", "url": "http://localhost:5173/eligibility"},
    {"name": "saved", "url": "http://localhost:5173/saved"}
]

VIEWPORTS = [
    {"mode": "desktop", "width": 1440, "height": 900},
    {"mode": "tablet", "width": 768, "height": 1024},
    {"mode": "mobile", "width": 375, "height": 812}
]

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        
        # 1. Login session setup on Desktop
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page = await context.new_page()
        
        print("1. Authenticating test user...")
        await page.goto("http://localhost:5173/login")
        await page.wait_for_load_state("networkidle")
        await page.fill('input[type="email"]', "jeevangowdahm25ci@rnsit.ac.in")
        await page.fill('input[type="password"]', "StudentSecure2026!")
        await page.click('button[type="submit"]')
        await page.wait_for_url("**/dashboard", timeout=10000)
        print("✓ Logged in successfully!")
        
        # Save storage state to reuse cookies and localStorage across viewports
        storage_state = await context.storage_state()
        await context.close()

        # 2. Iterate across viewports
        for vp in VIEWPORTS:
            print(f"\n--- Testing Viewport: {vp['mode'].upper()} ({vp['width']}x{vp['height']}) ---")
            vp_context = await browser.new_context(
                viewport={'width': vp['width'], 'height': vp['height']},
                storage_state=storage_state
            )
            vp_page = await vp_context.new_page()

            for item in PAGES_TO_TEST:
                print(f"  Navigating to {item['name']} ({item['url']})...")
                await vp_page.goto(item['url'])
                await vp_page.wait_for_load_state("networkidle")
                await asyncio.sleep(1.2)
                
                screenshot_filename = f"{item['name']}_{vp['mode']}.png"
                screenshot_path = os.path.join(ARTIFACT_DIR, screenshot_filename)
                await vp_page.screenshot(path=screenshot_path)
                print(f"  ✓ Saved {screenshot_filename}")

            await vp_context.close()

        await browser.close()
        print("\nAll responsive visual inspections completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())
