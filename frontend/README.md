# CAMO workspace prototype

An interactive React prototype of CAMO, an organizational memory workspace built around the supplied Figma dashboard.

## Run locally

```sh
npm install
npm run dev
```

## Included

- Sign in to the CAMO dashboard or enter the demo workspace. This prototype uses local demo sign-in without an account backend.
- Navigate to Dashboard, Team, Team Files, Tasks, and Activity pages from the left navigation. Module titles on the dashboard open their matching page.
- Hover to expand the left navigation; click the CAMO mark to keep it open.
- Drag modules to reorder them or resize from any corner; set any width and height, zoom each module from 10% to 100%, or remove and add modules. Cards reflow to avoid overlap, and Fix layout repacks them automatically.
- Filter sample tasks, notifications, deadlines, knowledge activity, and calendar events by date.
- Search with a sample CAMO AI response.
- Use the Gmail module to search sample messages and switch between relevance-first and newest-first ordering.
- Use the Google Drive module to search sample files and switch between recommended and recently viewed ordering; frequent access counts are shown for each file.
- Open the upload flow, select files, and view them in the Team files module.
- GitHub style activity heatmap, task board, notifications, deadlines, knowledge activity, messages, and shared calendar.

## Prototype scope

This is a front end prototype. Sign-in is a local demo flow; it does not authenticate an account. AI answers, Gmail messages, and Google Drive files use sample content, uploads are held in the current browser session, and collaboration data is illustrative. Gmail OAuth, Google sign-in, the Gmail and Drive APIs, and Adaptations AI Labs RAG are not connected yet.
