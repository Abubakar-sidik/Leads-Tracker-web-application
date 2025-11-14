# Leads Tracker Chrome Extension

## Overview

Leads Tracker is a user-friendly Chrome/Edge extension for saving, labeling, and managing business leads or any important links. It is designed for both beginners and professionals, with a focus on usability and clarity.

## Features

- Save links with custom labels for easy identification
- Save the current browser tab with one click
- Delete individual leads by right-clicking on them
- Delete all leads with a confirmation dialog
- Error messages for empty fields or actions on an empty list
- Responsive and modern UI with tooltips and clear feedback
- Data is stored locally in your browser (no server required)

## Installation

1. Download or clone this repository.
2. Open Chrome or Edge and go to `chrome://extensions` or `edge://extensions`.
3. Enable "Developer mode" (toggle in the top right or bottom left).
4. Click "Load unpacked" and select the `leadsTracker` folder.
5. The extension will appear in your browser's extension bar.

## Usage

- **Add a Lead:**
  1.  Enter a label (e.g., "GitHub") and a link (e.g., `https://github.com`).
  2.  Press Enter in the label field to move to the link field.
  3.  Press Enter in the link field or click "SAVE INPUT" to save.
- **Save Current Tab:** Click "SAVE TAB" to save the URL of your current browser tab.
- **Delete a Lead:** Right-click any lead in the list and confirm deletion.
- **Delete All Leads:** Click "DELETE ALL" and confirm. If the list is empty, you'll see a message.
- **Error Handling:** If you try to save with empty fields or delete when there are no leads, a red error message will appear above the buttons.

## File Structure

- `popup.html` — The extension's popup UI
- `index.js` — All logic for saving, rendering, and deleting leads
- `index.css` — All styling for the popup
- `manifest.json` — Chrome extension manifest
- `icon.png` — Extension icon
- `documentation/CHANGELOG.md` — Detailed change log with explanations for every edit

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## License

This project is open source and available under the [MIT License](LICENSE).

## Credits

Created by Abubakar Sidik. Special thanks to all contributors and testers.

---

For a detailed explanation of every change and code block, see `documentation/CHANGELOG.md`.
