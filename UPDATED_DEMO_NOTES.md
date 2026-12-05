# NEO Website — Updated Demo

## Main changes
- Organization name corrected to NEO Private Limited.
- Login no longer creates an account automatically.
- Signup requires name, email, organization and role.
- Email domain detection is included for common corporate domains.
- Verification is required before login.
- NEO Mail Center shows prototype verification / recovery emails.
- Forgot password + reset password added.
- Workspace contains direct links to all modules.
- Repositories: SAP, LIMS LAX, LabSolutions, TIAMO.
- New Incident and New  creation workflows added.
- Trend Intelligence page added.
- NEO Agent available globally and embedded inside each major workspace/module.
- The previous "/Continuous Improvement" department has been removed; continuous improvement is treated as a capability across each section, not a department.

## Important
Actual outbound email authentication cannot be performed by a static HTML ZIP alone. The prototype now simulates generated authentication emails inside NEO Mail Center. To send real emails, connect the authentication service to a transactional email provider and backend.

## Demo sequence
1. Open index.html.
2. Select Sign up.
3. Create an account with organization and role.
4. Open the verification center / NEO Mail Center and use the generated verification code.
5. Return to Login.
6. Enter the same email, organization and role.
7. Enter the registered password.
8. Open the Command Center.
9. Choose any module.
10. Use the NEO Agent embedded inside the module.
11. Create a New Incident or New .
12. Open Repositories or Trend Intelligence.


## Latest access-control changes
- Login is now two-step: credentials first, then a login authentication code sent to the registered email flow.
- Password visibility toggle is available on login and audit access screens.
- Audit Command Center uses a separate role-based access gateway.
- Front Room Only and Back Room Only have separate login IDs, passwords and role enforcement.
- Audit Access Administrator can create separate audit-role profiles in the prototype.
- Front Room users cannot open the Back Room workspace.
- Back Room users cannot operate Front Room presentation controls.


## Department-scoped NEO Agent
QC role is restricted to QC data/actions plus shared QMS, Audit, Audit Trail and NEO Agent. Other department pages are blocked. System Administrator retains all-department access.


## Time-bound Incident / Deviation control
- Level 1 Investigation deadline: 24 hours for all criticality levels.
- Level 2 / overall completion: Critical 24 hours, Major 48 hours, Minor 72 hours.
- The timeline engine runs when the NEO browser pages are active and also checks on page load.
- If an Incident misses Level 1, NEO automatically creates a controlled Deviation record marked `AUTO-RAISED — HUMAN VERIFICATION`.
- If Level 2 is missed, the record is marked for Human Verification and the breach is added to the Audit Trail.
- OOS / OOT / OOE / Other classification is captured during Incident/Deviation initiation.
- Incident / Deviation creation controls are centralized in QMS & Compliance; department pages do not show New Incident / Raise Deviation / OOX controls.
- The NEO Abnormality Monitor is a single direct section under QMS & Compliance. NEO suggests; an authorized human confirms and raises the deviation.
