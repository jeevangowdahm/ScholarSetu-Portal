import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        context = await browser.new_context(viewport={'width': 1280, 'height': 800})
        page = await context.new_page()

        # 1. Login to get authenticated state
        print("Navigating to login...")
        await page.goto("http://localhost:5173/login")
        await page.wait_for_load_state("networkidle")
        await page.fill('input[type="email"]', "jeevangowdahm25ci@rnsit.ac.in")
        await page.fill('input[type="password"]', "StudentSecure2026!")
        await page.click('button[type="submit"]')
        await page.wait_for_url("**/dashboard", timeout=10000)
        print("Logged in successfully to Dashboard!")

        # 2. Check Navbar Dropdown on /scholarships
        await page.goto("http://localhost:5173/scholarships")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        
        # Click on user profile menu button
        user_btn = page.locator('header button').filter(has_text="Jeevan")
        if await user_btn.count() > 0:
            await user_btn.first.click()
            await asyncio.sleep(0.5)
            await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/navbar_dropdown_clean.png")
            print("Saved navbar_dropdown_clean.png")

        # 3. Check /saved page
        await page.goto("http://localhost:5173/saved")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/saved_page_clean.png")
        print("Saved saved_page_clean.png")

        # 4. Check /colleges page
        await page.goto("http://localhost:5173/colleges")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/colleges_page_clean.png")
        print("Saved colleges_page_clean.png")

        # 5. Check /profile page (Phone OTP, Data Export, Danger Zone)
        await page.goto("http://localhost:5173/profile")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        danger_zone = page.locator('text=Danger Zone: Permanent Account Deletion')
        if await danger_zone.count() > 0:
            await danger_zone.scroll_into_view_if_needed()
            await asyncio.sleep(0.5)
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/profile_page_dangerzone.png")
        print("Saved profile_page_dangerzone.png")

        # 6. Check /eligibility page (Run Evaluation button)
        await page.goto("http://localhost:5173/eligibility")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        eval_btn = page.locator('button:has-text("Run Evaluation")')
        if await eval_btn.count() > 0:
            await eval_btn.scroll_into_view_if_needed()
            await asyncio.sleep(0.5)
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/eligibility_eval_button.png")
        print("Saved eligibility_eval_button.png")

        await browser.close()
        print("All UI checks completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())
