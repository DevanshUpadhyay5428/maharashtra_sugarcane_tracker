# UI screenshots

Generate screenshots against a running Spring application with the `demo` profile and the three demo credentials set in the environment:

```powershell
cd tools/screenshots
npm install
$env:APP_BASE_URL = 'http://localhost:8080'
npm run capture
```

The script emits each page in light and dark at desktop (1440×900) and mobile (390×844). It reads passwords from environment variables and does not save credentials.

| File prefix | Suggested figure caption |
|---|---|
| `01-landing` | Public Maharashtra sugarcane supply-chain landing page |
| `02-login` | Email and Google sign-in |
| `03-signup-role` | Account creation role selection |
| `04-signup-details` | Farmer account details |
| `05-profile-overview` | Signed-in farmer profile and network snapshot |
| `06-farmer-portal` | Farmer plot, harvest request and transporter bids |
| `07-logistics-portal` | Logistics trip queue and weather planning |
| `08-route-tracker` | Corridor status and reroute demonstration |
| `09-mill-portal` | Mill weighbridge, settlement and production analytics |
| `10-risk-alerts` | Role-filtered weather and freshness alerts |
| `11-state-analytics` | Maharashtra historical climate and production analytics |

The script captures views only; it does not create demo accounts or alter data. Outputs are generated under this folder and are not included in source until explicitly added.
