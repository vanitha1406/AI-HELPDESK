import puppeteer from 'puppeteer';

(async () => {
  console.log("Launching browser...");
  const browser = await puppeteer.launch({
    headless: "new"
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    console.log("Navigating to /student (Complaint Submission)...");
    await page.goto('http://localhost:3000/student', { waitUntil: 'networkidle0' });
    
    // Screenshot user dashboard / form
    await page.screenshot({ path: 'complaint_submission.png', fullPage: true });
    console.log("Saved complaint_submission.png");

    // Check if there's an SOS button on the screen to click to show modal
    const sosButton = await page.$('button.sos-btn, .sos, [aria-label*="SOS"], [class*="sos"]');
    if (sosButton) {
      console.log("Found SOS button, clicking it...");
      await sosButton.click();
      await new Promise(r => setTimeout(r, 1000)); // wait for modal animation
      await page.screenshot({ path: 'sos_message_alert.png' });
      console.log("Saved sos_message_alert.png");
    } else {
      console.log("Navigate to Home page to see if SOS is there...");
      // Alternatively, try the main landing page
      await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
      const sosHome = await page.$('button.sos-btn, .sos, [aria-label*="SOS"], [class*="sos"]');
      if (sosHome) {
        await sosHome.click();
        await new Promise(r => setTimeout(r, 1000));
        await page.screenshot({ path: 'sos_message_alert.png' });
        console.log("Saved sos_message_alert.png");
      } else {
        await page.screenshot({ path: 'home_page_or_sos.png', fullPage: true });
        console.log("Saved home_page_or_sos.png as fallback.");
      }
    }
  } catch (error) {
    console.error("Error running script:", error);
  } finally {
    await browser.close();
  }
})();
