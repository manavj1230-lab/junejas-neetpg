## RootPrep Admin Quick-Links

- **Custom Domain:** https://rootprep.space/
- **Manual Pro Approval (Supabase Table Editor):** https://supabase.com/dashboard/project/zodwllmkjvddkuvxtasu/editor
- **Supabase Auth Users:** https://supabase.com/dashboard/project/zodwllmkjvddkuvxtasu/auth/users
- **Netlify Dashboard:** https://app.netlify.com/projects/junejas-neetpg/overview
- **Localhost:** http://localhost:3000/

### Quick 1-Line SQL Pro Approval
```sql
UPDATE profiles SET is_subscribed = true WHERE email = 'student@gmail.com';
```

### Email Alert Setup (`/api/notify-payment`)
Add `RESEND_API_KEY` to `.env.local` (and Netlify Environment Variables) to send instant UTR alerts to `gurmehar.juneja@yahoo.com`. You can also add a Supabase Database Webhook on `INSERT` into `payment_requests` pointing to `https://rootprep.space/api/notify-payment` as a backup.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
