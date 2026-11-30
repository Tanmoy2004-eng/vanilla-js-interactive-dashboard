# Pulse — Vanilla JavaScript Interactive Dashboard

A responsive analytics dashboard built with **HTML5, CSS3 and plain JavaScript**. No frameworks, libraries, build tools or package installation are required.

## Features

- Live client-side filtering by search term, date period, status and category.
- Search across order ID, customer, product and category.
- Sort transactions by newest, oldest, highest amount and lowest amount.
- KPI cards for revenue, orders, customers and average order value.
- Revenue chart drawn with the native Canvas API.
- Sales-by-category donut chart generated with CSS conic gradients.
- Responsive transaction table with pagination and empty state.
- Create new orders using a native HTML dialog.
- Export the currently filtered transactions as CSV.
- Light/dark theme toggle, with theme preference saved in localStorage.
- Mobile navigation, keyboard shortcut (Ctrl/Cmd + K), and accessible labels/status messages.

## Project structure

```text
vanilla-js-interactive-dashboard/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Run in VS Code

1. Extract the ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Open `index.html` in your browser.

**Recommended:** Install the VS Code extension **Live Server**, right-click `index.html`, then choose **Open with Live Server**. The project does not require npm, Node.js, Python, a backend, or a database.

## How it works

- `index.html` contains the semantic dashboard structure and controls.
- `styles.css` provides the responsive layout, components, and theme variables.
- `app.js` owns the sample data, filtering, sorting, pagination, calculations, charts, CSV export and interactions.

## Customization

- Edit the `names`, `categories`, `products` and `orders` data near the top of `app.js`.
- Adjust the `colors` object to change chart category colors.
- Change `pageSize` to control the number of table rows per page.
- The demo starts with sample transactions. New orders are added in memory for the current page session; the selected color theme persists in localStorage.

## Note

This is a front-end demonstration. It uses sample data and does not connect to a real payment service, server or database. Currency is displayed in USD; change the `money()` formatter in `app.js` to use another currency.
