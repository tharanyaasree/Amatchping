# ♟ ChessPing TN — Chess Tournament Notifier

## What this app does
- Users sign up with their **name, age, and districts**
- ChessPing checks if they are **age-eligible** for each tournament
- When a matching tournament is found → **email alert is sent automatically**
- Users can also click **"Send test alert now"** to verify their email works

---

## Folder structure (what you see in VS Code)
```
chesspingtn/
├── server/                  ← BACKEND
│   ├── index.js             ← starts Express server + cron jobs
│   ├── models/
│   │   ├── User.js
│   │   ├── Tournament.js
│   │   └── AlertLog.js      ← tracks every email sent
│   ├── routes/
│   │   ├── auth.js          ← register, login, update profile
│   │   ├── tournaments.js   ← list, filter, add tournaments
│   │   ├── alerts.js        ← test alert, history, toggle
│   │   └── ai.js            ← AI tutor + chess moves
│   ├── middleware/
│   │   └── auth.js
│   └── utils/
│       └── alertService.js  ← THE MAIN EMAIL ENGINE
│
├── client/                  ← FRONTEND
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── context/AuthContext.jsx
│       ├── components/Navbar.jsx
│       └── pages/
│           ├── Home.jsx     ← tournament browser
│           ├── Rules.jsx    ← chess rules
│           ├── Play.jsx     ← AI chess game + tutor
│           ├── Auth.jsx     ← login + 2-step register
│           └── Profile.jsx  ← alerts, test email, history
│
├── package.json             ← ROOT — runs both together
├── .env.example             ← copy this to .env and fill in
└── README.md
```

---

## Setup — step by step

### Step 1 — Open folder in VS Code
File → Open Folder → select chesspingtn

### Step 2 — Open terminal (Ctrl + `)

### Step 3 — Create .env file
```
copy .env.example .env
```
Then open .env and fill in your values (see below).

### Step 4 — Install packages
```
npm run install-all
```

### Step 5 — Start MongoDB
Open a NEW terminal window and run:
```
mongod
```
Keep this window open always.

### Step 6 — Start the app
In the first terminal:
```
npm run dev
```

### Step 7 — Open browser
http://localhost:5173

### Step 8 — Load sample tournaments
Click "Load sample data (dev)" on the home page.

---

## How to fill .env

Open the .env file. Here is what each line means:

```
PORT=5000
```
Leave as-is. This is the backend port.

```
MONGO_URI=mongodb://localhost:27017/chesspingtn
```
Leave as-is if MongoDB is installed locally.

```
JWT_SECRET=any_random_words_here
```
Type any random words. Example: myChessSecret2025TamilNadu

```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
```
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Click "API Keys" → "Create Key"
4. Copy and paste here

```
EMAIL_USER=yourname@gmail.com
```
Your Gmail address.

```
EMAIL_PASS=abcd efgh ijkl mnop
```
This is NOT your Gmail login password. It is a special App Password.
Follow these steps:
1. Go to https://myaccount.google.com
2. Click Security (left menu)
3. Under "How you sign in to Google" → turn ON 2-Step Verification
4. In the search bar at the top of the page, search: App passwords
5. Click App passwords
6. Under "App name" type: ChessPing
7. Click Create
8. Copy the 16-character password shown (like: abcd efgh ijkl mnop)
9. Paste it into .env: EMAIL_PASS=abcdefghijklmnop  (remove spaces)

```
CLIENT_URL=http://localhost:5173
```
Leave as-is.

---

## Testing emails

1. Register an account at http://localhost:5173/register
2. Fill in your real email, age, and select some districts
3. Go to http://localhost:5173/profile
4. Click "Send test alert to my email now"
5. Check your inbox (and spam folder)

If email fails, the error message will tell you exactly what is wrong.

---

## How automatic alerts work

- Every day at **8:00 AM** the server checks all users
- Every day at **6:00 PM** it checks again
- If a new tournament is added to the database → alerts fire **instantly** to all eligible users
- Users with "Instant" frequency get alerts the moment a match is found
- Users with "Daily" frequency get one email per day maximum
- Users with "Weekly" frequency get one email per week maximum

---

## Common errors

| Error | Fix |
|-------|-----|
| `mongod` not found | Install MongoDB from mongodb.com |
| `npm` not found | Install Node.js from nodejs.org |
| Cannot connect to MongoDB | Run `mongod` in a separate terminal |
| Email not sending | Check EMAIL_USER and EMAIL_PASS in .env. Make sure App Password has no spaces. |
| AI tutor not working | Add ANTHROPIC_API_KEY to .env |
| Port 5000 in use | Change PORT=5001 in .env |
