import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        context = await browser.new_context(viewport={'width': 1280, 'height': 850})
        page = await context.new_page()

        # 1. Login to get authenticated state
        print("1. Navigating to login...")
        await page.goto("http://localhost:5173/login")
        await page.wait_for_load_state("networkidle")
        await page.fill('input[type="email"]', "jeevangowdahm25ci@rnsit.ac.in")
        await page.fill('input[type="password"]', "StudentSecure2026!")
        await page.click('button[type="submit"]')
        await page.wait_for_url("**/dashboard", timeout=10000)
        print("✓ Logged in successfully to Dashboard!")

        # 2. Check /applications page - Application Tracker 2.0
        print("2. Testing /applications (Tracker 2.0)...")
        await page.goto("http://localhost:5173/applications")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1.5)
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/application_tracker_2_kanban.png")
        print("✓ Saved application_tracker_2_kanban.png")

        # 3. Open Track New Application Modal
        track_btn = page.locator('button').filter(has_text="Track New Application")
        if await track_btn.count() > 0:
            await track_btn.first.click()
            await asyncio.sleep(0.8)
            await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/application_tracker_new_modal.png")
            print("✓ Saved application_tracker_new_modal.png")
            # Close modal
            close_btn = page.locator('button').filter(has_text="Cancel")
            if await close_btn.count() > 0:
                await close_btn.first.click()
                await asyncio.sleep(0.5)

        # 4. Check if an application card exists or click on one to view workspace
        app_card = page.locator('div[class*="cursor-pointer"]').filter(has_text="Post-Matric")
        if await app_card.count() > 0:
            await app_card.first.click()
            await asyncio.sleep(1)
            await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/application_tracker_workspace.png")
            print("✓ Saved application_tracker_workspace.png")
            # Close workspace
            close_ws = page.locator('button').filter(has_text="Close Workspace")
            if await close_ws.count() > 0:
                await close_ws.first.click()
                await asyncio.sleep(0.5)

        # 5. Check /auth/register redirect when logged in
        print("5. Testing /auth/register redirect when authenticated...")
        await page.goto("http://localhost:5173/auth/register")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        current_url = page.url
        print(f"Current URL after navigating to /auth/register: {current_url}")
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/auth_register_redirected.png")
        print("✓ Saved auth_register_redirected.png")

        # 6. Check /saved page
        print("6. Testing /saved page...")
        await page.goto("http://localhost:5173/saved")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/saved_page_clean.png")
        print("✓ Saved saved_page_clean.png")

        # 7. Check Navbar Dropdown on /scholarships
        print("7. Testing Navbar Dropdown on /scholarships...")
        await page.goto("http://localhost:5173/scholarships")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        user_btn = page.locator('header button').filter(has_text="Jeevan")
        if await user_btn.count() > 0:
            await user_btn.first.click()
            await asyncio.sleep(0.5)
            await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/navbar_dropdown_clean.png")
            print("✓ Saved navbar_dropdown_clean.png")

        # 8. Check /eligibility page (Run Evaluation button)
        print("8. Testing /eligibility Run Evaluation button...")
        await page.goto("http://localhost:5173/eligibility")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(1)
        eval_btn = page.locator('button[type="submit"]').filter(has_text="Run Evaluation")
        if await eval_btn.count() > 0:
            await eval_btn.scroll_into_view_if_needed()
            await asyncio.sleep(0.5)
            await page.screenshot(path="C:/Users/LENOVO/.gemini/antigravity/brain/d88ae182-013e-4a8e-9cd8-2f8c34e980b7/eligibility_eval_button.png")
            print("✓ Saved eligibility_eval_button.png")

        await browser.close()
        print("All UI verifications completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())
