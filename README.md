# Acme Blooms CRM: Leads and Pipeline

A small CRM for Acme Blooms, a flower shop. Customers ask about wedding and event flowers by phone, Facebook or the website. Every enquiry (a lead) is saved in one place with one salesperson in charge, and the owner can see how much money is coming.

## What it does

1. **Record:** save a lead with name, phone, source (Phone, Facebook, Website), a note and an expected amount in taka.
2. **Check:** the same phone cannot be saved twice, however it is typed (`01711-000000` and `+8801711000000` are the same number).
3. **Flow:** a lead moves New, Proposal sent, then Won or Lost. Lost needs a reason. A Won or Lost lead is closed and does not move again.
4. **Find:** search leads by name or phone, newest first.
5. **Access:** each lead has one salesperson. A salesperson sees only their own leads; the owner sees all.
6. **Time:** every lead shows the date it came in, and leads untouched for 7 days are marked Waiting.
7. **Numbers:** each step shows how many leads it has and their total amount.
8. **History:** every step change is kept with who made it and when.

Not in scope: reminders, teams, quotations, emails, file uploads.

## Status

Planning. Setup, usage and test instructions will be added here as the project is built.
