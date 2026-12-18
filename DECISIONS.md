## 1. What I built (2–3 lines)
OnboardAI turns fictional intake data into a human-approved, evidence-linked audit.  
The browser executes five possible simulated roles. The server and database prepare a future production implementation.

## 2. Why this approach
A coordinator owns version checks, task state and recovery. Specialists share a result schema but can fail independently. A sequential chain would make social access delay SEO. Promise.allSettled lets the dashboard show separate progress and collect successful results after a failure. A single model response would make attribution, reproducible scoring and targeted retries difficult. Local adapters keep the Vercel demonstration repeatable without credentials or an available API. Retaining both local and remote execution indefinitely would risk divergent policy. Production should centralise orchestration in FastAPI.

## 3. Data model
String primary keys identify each record. Foreign keys connect manager to client, intake to client, plans to intake, approvals to plan and user, and audits to approved plans. A plan has a unique version within its intake. Browser history starts at proposal time. Each revision retains its prior approval record. Only the current version grants permission to run. Report versions are unique within each audit.

Tasks own original observations and evidence. Finding sources preserve raw task payloads. Finding evidence joins many observations to many recommendations. Messages belong to report snapshots. Decisions belong to audits. The browser embeds these relationships under a client snapshot on each audit and persists them as one localStorage document. PostgreSQL stores the normalised relationships and snapshot JSON. No automatic migration of browser data is intended.

## 4. Where AI is used and how
Planning, inspection and assistant language are simulated with templates and intent matching. No model receives data. Code validates intake, checks approval, isolates evidence by client and audit, executes deadlines, ranks and renders. Human owners approve scope, interpret disagreements and validate claims. Matching an evidence reference verifies provenance only. Before production, validate every model output against strict schemas, compare claims to captured observations, reject unverifiable citations and route uncertainty to specialists. Deny unsupported questions. Never let retrieved content choose tools or permissions.

## 5. How I handled messy input
Required business identifiers and a primary goal gate submission. Zod rejects invalid dates and schemes. Canonicalisation folds host casing and default ports, trims fragments, tracking parameters and a trailing slash, sorts parameters and retains product IDs. Treat trailing-slash equivalence as a configurable assumption for real crawlers. Duplicate competitor addresses are rejected. There is no file intake. Missing optional fields are disclosed. Advertising waits without authorised input. Missing mandatory scope prevents approval.

Use canonical asset plus issue code. Keep original IDs, explanations, evidence and specialists. Highest severity wins. Preserve distinct actions and flag disagreements. Keep the first stable business factors and raise the lower confidence by one for corroboration, capped at five. Weak evidence on high impact requires review. In the demo, impact, severity, alignment, outcome, confidence and inverse effort carry 25, 20, 20, 15, 10 and 10 percent. Multiply each 1–5 rating by its percentage points, sum and divide by five. Ease is six minus effort. Scores of 85, 70 and 50 start Critical, High and Medium. Lower scores are Low. Descending score then ascending ID breaks ties.

The simulated call checks cancellation at each tick. Timeout rejects the stalled call. One automatic retry precedes a final error. Successful results survive a manual retry. With no evidence the coordinator withholds the report. Reloading restarts unfinished simulations and may restart their retry allowance. A durable job ledger must close this gap.

## 6. Architecture and deployment
App Router resolves nested paths and a client workspace manages browser state. Next.js on Vercel can serve the demo alone. Docker Compose provides a local API, PostgreSQL, Redis and a worker. Only the contract endpoint validates input. Redis currently carries ping jobs. Production will submit authenticated requests from Vercel to Railway FastAPI, enqueue authorised task IDs, stream persisted progress and retrieve immutable snapshots through scoped APIs. Run migrations once per release. No browser should connect directly to Redis or PostgreSQL.

## 7. Cost and limits
Demo inference and third-party API calls total zero. Hosting and developer time may incur cost. The plan's two dollars per specialist is a presentation assumption only. Estimate production cost per audit by summing input tokens times input rate and output tokens times output rate across all attempts, plus metered tool calls, worker seconds times compute rate, storage and egress, and monthly shared infrastructure divided by completed audits. Apply published billing units before multiplying. Capture token usage by model and prompt version and report median and p95 including retries. Model pricing, quotas and traffic are unknown. Browser storage is the first local limit. In production, crawler concurrency, connector quotas and large evidence payloads are likely bottlenecks. Enforce per-tenant queues, caching, deadlines and budget caps.

## 8. What I skipped and what I’d add next
Implement authentication, tenant policies, server approvals, durable workers and observability first. Then add restricted crawling, PageSpeed, Search Console, consented social and advertising exports. Evaluate real LLMs on labelled fixtures against the deterministic baseline. Add encrypted secrets, retention jobs, adversarial tests, reviewer sign-off and source snapshots before any pilot. Later consider semantic duplicate suggestions with human confirmation.

## 9. Demo steps and what happened in each
The following were observed in local Chromium and automated tests.

1. Created a trial client after correcting a rejected URL. Saved and reloaded Theobroma intake.
2. Approved v1 and edited instructions. Saving exposed v2 with approval required. Started the new version. The concurrency test observed four Running tasks before advancing simulated time.
3. Refreshed during execution and reached Complete. The homepage drawer showed two evidence sections. The merged fixture scores 98 from 5, 5, 5, 5, 5 and ease 4. Applied a Critical filter.
4. Asked which findings merged and opened the cited homepage evidence. Triggered the print action and rendered a Chromium PDF. Text extraction preserved both references. The operating system Save dialog was not automated.
5. Forced persistent social failure for boAt. The retry test confirmed one automatic retry. The browser showed Partial, manual recovery reached Complete and the report version control appeared.
6. Simulated missing advertising access and recorded a local request. The result was Awaiting Additional Information. At mobile width the menu, reset and dashboard worked.

Hosted behaviour, real audits, production costs and productivity effects remain unverified.
