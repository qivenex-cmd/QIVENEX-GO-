# Connect Paystack (test mode)

Checkout uses sample payments until these steps are done. Test mode moves no real money.

## Keys: what goes where

| Key | Starts with | Where it goes |
| --- | --- | --- |
| Paystack secret key | `sk_test_` | Supabase only (step 3). Never in the app, `.env`, a chat or an email |
| Supabase project URL | `https://` | `.env` in this folder |
| Supabase publishable key | `sb_publishable_` | `.env` in this folder |

The Paystack public key (`pk_test_`) and the Supabase secret key (`sb_secret_`) are not needed.

## 1. Create the accounts

- **Paystack:** sign up at https://paystack.com for QIVENEX, and keep the dashboard in **Test Mode**.
- **Supabase:** sign up at https://supabase.com and create a project. Save the database password it gives you.

## 2. Create the payments table

In Supabase, open **SQL Editor**, paste everything from `supabase/migrations/20261231120000_payments.sql`, and press **Run**.

## 3. Save the Paystack secret key

1. In Paystack, open **Settings > API Keys & Webhooks** and copy the **Test Secret Key**.
2. In Supabase, open **Edge Functions > Secrets** and add a secret named `PAYSTACK_SECRET_KEY` with that value.

The server refuses live keys (`sk_live_`) on purpose, because the shops and prices are samples.

## 4. Put the server online

In the project folder, run these one at a time. The project ID is in Supabase under **Project Settings**.

```
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_ID
npm run payments:deploy
```

## 5. Tell Paystack where to send results

In Paystack, under **Settings > API Keys & Webhooks**, set the **Test Webhook URL** to:

```
https://YOUR_PROJECT_ID.supabase.co/functions/v1/paystack-webhook
```

This records a payment even if the customer closes the app straight after paying.

## 6. Connect the app

Fill in the two lines in `.env`, then stop and restart `npx expo start`. Checkout now shows **Pay with Paystack**.

Pay using one of the test cards Paystack shows on its page. Results appear in Supabase under **Table Editor > payments**, and in Paystack under **Transactions**.

## How it stays safe

- The server works out every price itself. If the phone shows a different total, nothing is charged.
- An order is placed only after the server confirms the exact amount with Paystack.
- An unfinished payment is continued, not started again, so one order is not paid for twice.
- Card details go only to Paystack. The payments table holds no names, emails or addresses.

After changing sample prices in the code, run `npm run payments:sync` and then `npm run payments:deploy`. Prices changed inside a demo portal stay on that phone, so Paystack checkout refuses those items.

## Before taking real money

- Paystack approves the business and its bank account.
- Real sellers, menus and prices replace the samples, and customers have real accounts.
- Orders are saved on the server. Today they clear when the app closes, although the payment record stays.
- Refunds go through Paystack. Cancelling in the app only adds a sample refund to the demo wallet.
- Someone checks payments marked `review`, where the amount paid did not match the order.
- Foody Takeout agrees in writing before its name is used to collect money.
