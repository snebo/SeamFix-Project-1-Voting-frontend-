# SeamFix Voting

**Live demo:** https://seam-fix-project-1-voting-frontend.vercel.app (sign in as voter or admin with one click; sample data resets daily)

**API:** https://voting-brmu.onrender.com

The web app for state-by-state polls: voters vote once in polls for their state and see results as charts; admins create, edit and close polls.

Angular 21, Tailwind and Chart.js. The API is in [SeamFix-Project-1-Voting-backend-](https://github.com/snebo/SeamFix-Project-1-Voting-backend-) (NestJS, PostgreSQL).

## Try it

When the API runs in demo mode, the sign-in page has **Sign in as voter** and **Sign in as admin** buttons. The data is made up and resets daily. A sleeping free server can take about a minute to answer the first request.

## Run it

```bash
npm ci
npm start        # http://localhost:4200
npm test
```

The API address is in `src/environments/`.

## Deploy

`vercel.json` holds the build command, output folder and the rewrite that makes page refreshes work.
