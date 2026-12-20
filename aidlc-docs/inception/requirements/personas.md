# Personas: Acme Blooms Leads & Pipeline CRM

BMAD agent: John (Product Manager)
Status: Draft for approval

## Persona 1: The Owner
| | |
|---|---|
| Role | `OWNER` |
| Who | Owns the flower shop; wants to know how much money is coming |
| Goals | See every lead; see how many leads and how much money sit in each stage; see who is in charge of each lead; spot stalled leads |
| Frustrations | Notebooks; the same customer called by two staff with different prices; an order lost last month |
| Needs from the product | Dashboard per stage (count and BDT), full lead list, search, lead history |
| Permissions | Can view all leads and all statistics; can assign leads to salespeople |

## Persona 2: The Salesperson
| | |
|---|---|
| Role | `SALESPERSON` |
| Who | Shop staff who answer phone, Facebook and website enquiries (example names: Karim, Sumi) |
| Goals | Record an enquiry quickly; know it is not already someone else's; move own leads forward; see which own leads are waiting |
| Frustrations | Not knowing if a customer was already contacted; duplicate records |
| Needs from the product | Create lead, search own leads, change status, add Lost reason, Waiting marker |
| Permissions | Can view and manage only leads assigned to them; cannot open another salesperson's lead |

## Example journey
Rina phones about wedding flowers. Karim creates her lead (`01711-000000`, source Phone, ৳50,000). If Sumi later types `+8801711000000`, the system refuses it because it is the same number. Karim moves the lead to Proposal Sent, then to Lost with the reason "Too expensive". The owner sees the change in the dashboard and in the history.
