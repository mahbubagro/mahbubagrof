# mahbubagrof

## Clinic workspace

The clinic app includes animal/owner records, a monthly appointment calendar, dashboard reminders, filtered record search, and date-range reports. Reports can be downloaded as CSV or as an Excel workbook; administrators can download a clinic-scoped JSON backup and review the activity log.

The existing account roles are enforced by the backend: administrators have full access, veterinarians can edit clinical records and view reports, and assistants can manage routine records and appointments. This deployment currently has one user and does not include staff account management. JSON backups are downloads only; automated cloud backups and restore are not included.

## Health endpoint

`GET /api/health` is a public Vercel endpoint that can be used for uptime monitoring.
Set `FRONTEND_KEEPALIVE_URL` to `https://your-project.vercel.app/api/health` in the backend repository's GitHub Actions variables to include it in the scheduled keepalive workflow.
