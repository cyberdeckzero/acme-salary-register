# ACME salary register — release one

**User and goal.** ACME's HR manager maintains annual base salaries for 10,000 employees in several countries. Today the manager has to find the right spreadsheet, edit a cell, then check which reports use it. Success means they can find one employee, change their pay, explain the change later, and answer a pay question from the same records.

| Job | Acceptance criteria |
| --- | --- |
| Find an employee | Search by employee ID or name; narrow by country and department. Page results in a stable order. Show the employee ID even for duplicate names. |
| Record a salary change | Show the current annual base and currency. Accept a positive amount in that currency and require a reason. A successful save takes effect immediately. Reject stale edits and retain the prior salary, new salary, reason and time together. |
| Answer a pay question | For a selected country or department, show headcount, total annual base and median annual base **per currency**. Filters apply to every employee in scope, regardless of the directory page. An empty group is distinguishable from a zero salary. |
| Evaluate the product | Provide a deployed web app with 10,000 reproducible fictional employees, a short recorded walkthrough, automated tests and local run instructions. Salary changes survive refresh and application restarts. Clearly identify the demo data. |

**Money and access.** The release measures gross annual base pay only. Store amounts as integer minor units. Seed only currencies with two decimal places. Retain the employee's assigned currency on edit. The published assessment is a synthetic HR sandbox; no real personnel records or uploads belong in it.

**Deliberate exclusions.** No worldwide monetary total: without an agreed FX source and valuation date it would imply precision we do not have. No payroll, taxes, equity or benefits: the register records pay decisions rather than disbursing money. No future-dated changes or approval chains: one HR manager records a decision already made. No employee lifecycle management or general spreadsheet importer: the seed stands in for the existing roster; mapping and reconciling ACME's actual files needs sample workbooks. Enterprise identity and role provisioning are prerequisites for using real data, outside this synthetic assessment.
