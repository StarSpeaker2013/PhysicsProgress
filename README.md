# Physics Progress

Andy and Grace use this checklist to track their progress through the first semester of UC Scout Physics. Choose your name, expand the Physics Primer or one of the nine sections, and check off completed activities. Uncheck an item to undo it.

All 60 activities count equally, including introductory pages, videos, worked examples, and free-response question (FRQ) PDFs. Progress never resets weekly. Each section header shows both students' completion counts. The dashboard displays the latest completion dates in Los Angeles time. On another device, select **Refresh** or reopen the page to see updates.

**Privacy:** Choosing a name does not verify identity. Anyone with the public web app URL can view and change both students' records. Keep the spreadsheet private and store only course progress, not sensitive information. Anonymous requests can exhaust Apps Script quotas.

## Upgrade from the nine-item checklist

In the original spreadsheet, open **Extensions → Apps Script**. Replace the script with [Code.gs](./Code.gs), save it, and run `setup`. The new `Physics Items` tab starts at zero for both students. The original `Physics Progress` tab stays intact as a backup; its test records are not imported.

Select **Deploy → Manage deployments → Edit → New version → Deploy**. Keep the existing web app URL and refresh the website before checking off activities.

## Set up Google Sheets

1. Create a dedicated blank spreadsheet in [Google Sheets](https://sheets.new). For consistent dates, set the spreadsheet time zone to Los Angeles under **File → Settings**.
2. From the spreadsheet, select **Extensions → Apps Script**. Replace the default code with [Code.gs](./Code.gs) and save it.
3. Select `setup` from the function menu, click **Run**, and authorize the script as the spreadsheet owner. Confirm that the `Physics Items` tab contains 60 activity IDs in the first column, followed by columns for Andy and Grace. Running `setup` again preserves existing records.
4. Select **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, not **Anyone with a Google account**. If your organization blocks anonymous access, use an account that permits it.
5. Click **Deploy** and copy the web app URL ending in `/exec`, not `/dev`. Open it in a private browser window. You should see JSON containing both `Andy` and `Grace`, not a sign-in page, an error, or the script editor.

## Publish on GitHub Pages

1. If you copied this project or created a new deployment, replace `endpoint` at the top of [app.js](./app.js) with your full `/exec` URL. Otherwise, the site will read and write the original spreadsheet. No API key or GitHub secret is required.
2. Push the project to `main`. In the repository, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, and click **Save**. No build step is required.
3. Open the published URL in two browsers. Select Andy in one and Grace in the other. On a fresh checklist, check off Andy's first activity and wait for **Saved**. His overall progress should read **1/60 (2%)** and the Primer should show **1/9**. Select **Refresh** in Grace's browser and confirm that only Andy's progress changed. Undo the check and reload to verify that the change persists.

If the URL is missing or a save cannot be confirmed, the site disables editing. Fix the connection and select **Refresh** to verify the saved state before continuing.

## Updates and recovery

Republishing the site or restarting the script does not reset the spreadsheet. To update the script without changing the URL, edit the existing deployment and select **New version → Deploy**. Repeat the two-browser check after deployment.

Do not rename the `Physics Items` tab or delete or reorder its rows or columns. To recover from accidental edits, open **File → Version history → See version history** in Google Sheets. Restoring an entire version also rolls back any later changes by the other student.
