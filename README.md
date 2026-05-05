# Capstone Recruitment Board

A shared board for engineering capstone students to post projects, advertise open spots, and find teammates.

## What it does

- Groups post their project with a description, skills needed, and contact info
- Students without a group can list themselves as available
- Filter projects by skill tags
- Search across all projects
- Data is shared in real-time across everyone who visits

## Tech stack

- **Frontend** — plain HTML/CSS/JS (no framework)
- **Backend** — Node.js + Express
- **Database** — SQLite (single file, zero setup)
- **Hosting** — Railway

---

## Deploy to Railway (step by step)

### Prerequisites
- A [Railway](https://railway.app) account (free — sign up with GitHub)
- [Node.js](https://nodejs.org) installed on your computer
- [Git](https://git-scm.com) installed on your computer

---

### Step 1 — Get the code onto your computer

Download and unzip the project folder, then open a terminal inside it.

### Step 2 — Push to GitHub

Railway deploys from GitHub, so you need the code there first.

```bash
git init
git add .
git commit -m "Initial commit"
```

Then go to [github.com/new](https://github.com/new), create a new **public** repository called `capstone-board`, and follow the instructions to push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/capstone-board.git
git branch -M main
git push -u origin main
```

### Step 3 — Deploy on Railway

1. Go to [railway.app](https://railway.app) and click **"Start a New Project"**
2. Choose **"Deploy from GitHub repo"**
3. Select your `capstone-board` repository
4. Railway will automatically detect it's a Node.js app and deploy it
5. Click **"Generate Domain"** in the Settings tab to get a public URL

That's it — your board is live! Share the URL with your class.

---

### Step 4 — Share the URL

The URL will look something like:
```
https://capstone-board-production.up.railway.app
```

Share this with your class. Everyone who visits will see the same live data.

---

## Local development (optional)

If you want to run it on your own computer first:

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000)

---

## Customising the skill list

Open `public/index.html` and find this line near the top of the `<script>` section:

```javascript
const ALL_SKILLS = [
  'Embedded C','Python','React Native','PCB design', ...
];
```

Edit this array to add or remove skills relevant to your program.

---

## Notes

- The SQLite database file (`board.db`) is created automatically on first run
- Railway's free tier includes persistent storage, so data survives restarts
- Anyone with the URL can post or delete listings — this is intentional for a class setting (no login required)
- If you want to add a password or restrict access, open an issue or ask your instructor
