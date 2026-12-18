# OnboardAI · AI adoption plan

## 1. Product overview
Project 23 gives account managers one place to turn a client brief into an approved audit, inspect specialist evidence and prepare a client conversation. The demonstration uses fictional onboarding examples.

## 2. Executive summary
Seek approval for a supervised pilot of the coordination workflow. The first decision is whether clearer handoffs and traceable evidence justify integrating live sources. A fast simulated run cannot establish that. Compare human effort and review quality on matched cases before expanding access.

## 3. Business problem
Separate departmental checklists make ownership and readiness hard to see. If several teams report the same symptom, a client can receive competing priorities. Missing permissions can be mistaken for a clean bill of health.

## 4. Hypothetical existing workflow
A manager copies the brief into tickets, requests access, waits for website, search, social, competitor and optional paid-media notes, then reconciles spreadsheets and formats a report. Access delays count toward elapsed time even when nobody is actively working.

## 5. Proposed AI-assisted workflow
Capture a structured brief once. Propose scoped assignments. Obtain approval for the exact version. Dispatch independent work, preserve failures and collect observations with source IDs. Merge, rank and explain findings. A specialist verifies disputed claims before the manager decides what to share.

## 6. Stakeholder analysis
| Owner | Decision | Evidence needed |
|---|---|---|
| Adoption lead | Pilot or stop | Quality, cost and effort comparison |
| Account manager | Scope and release | Goals, permissions, gaps and citations |
| Discipline leads | Technical validity | Raw exports, reproducible checks and disagreements |
| Security owner | Permit sources | Consent, data flow, access and deletion tests |
| Client contact | Grant access | Purpose, retention and revocation process |

## 7. Target user personas
A manager juggling accounts needs a resumable queue and an explicit next decision. An SEO analyst needs to inspect why performance was merged. An operations lead needs to distinguish blocked, failed and completed work. The client receives only an approved export.

## 8. Current pain points
Interview managers about time spent chasing replies, conflicting severity labels, copying screenshots and reworking reports. Ask discipline leads to identify omissions from past briefs. Treat these as discovery hypotheses until measured.

## 9. AI adoption opportunities
Test interpretation of free-text goals, tailored instructions, source-grounded summaries and follow-up answers. Start with low-risk drafting. Compare suggestions to templates on held-out examples, recording factual errors and reviewer edits. Defer autonomous actions.

## 10. Functional requirements
Preserve drafts, required inputs and goal hierarchy. Expose plan versions, tools, access and approvals. Show concurrent task progress and independent recovery. Produce a versioned report with coverage, filters, score explanations, source citations, decisions and printable output. Retain prior reports after retry.

## 11. Non-functional requirements
The demo must run without paid services, reload safely and support small screens. Production gates include tenant isolation, keyboard access, idempotent writes, bounded execution, traceable approvals, backup restoration and source deletion. Set performance targets after measuring representative inputs.

## 12. User stories
- As a manager I can change a proposed assignment and see that prior consent no longer applies.
- As a reviewer I can open a merged concern and compare each source before assigning work.
- As an operator I can retry a failed task without charging for completed work twice.
- As a lead I can separate actual effort, waiting time and simulated savings.

## 13. Acceptance criteria
Reject malformed URLs, stale approvals and unsupported claims. Execute four eligible core roles concurrently. Missing advertising access must yield zero paid findings. A second failure must leave successful evidence intact. A shared homepage issue must appear once with two citations. Preserve limitations in print. See VERIFICATION.md for observed coverage.

## 14. Six mandatory technical layers
Next.js handles interaction. FastAPI will enforce policy. PostgreSQL will preserve relationships and snapshots. Docker packages local services. Git and GitHub Actions support review and repeatable tests. Vercel serves the independent demo and Railway is the proposed production service host.

## 15. Multi-agent architecture
The coordinator owns a run ID, approved plan version and task per selected role. Future transactions should commit approval and a dispatch outbox atomically. Workers lease jobs keyed by tenant, audit, specialist and attempt. Reject late writes using a generation number. Finalise only after eligible tasks settle. Store a new immutable report after recovery.

## 16. Specialist responsibilities
| Domain | Checks | Human validation |
|---|---|---|
| Website | Mobile friction, speed, broken journeys, accessibility | Reproduce on target devices |
| SEO | Indexing, metadata, links and local schema | Verify crawl and Search Console scope |
| Social | Profile consistency, cadence and campaign paths | Check account identity and consent |
| Competitor | Differentiators, content gaps and CTAs | Confirm peers and comparable offers |
| Advertising | Tracking, structure and budget controls | Verify account permission and export dates |

## 17. Human-in-the-loop checkpoints
The manager resolves missing objectives and excluded core domains before approval. Scope changes require another sign-off. The client grants source access. Specialists review weak confidence or conflicting recommendations. Require a recorded release decision for external delivery in production.

## 18. AI versus traditional code responsibilities
A model may suggest wording, explain implications and map questions to approved evidence. Deterministic services own validation, canonicalisation, deduplication, numeric scores, scheduling, authorization, state changes, citations and persistence. Humans decide whether an observation warrants action. No model should change campaign settings.

## 19. Data requirements
Collect company, public URL, industry, manager, target audience, market, objectives, selected scope and access status. Treat optional social profiles and competitors as unverified. Store source timestamps, tool versions, consent, identity and retention class. Keep credentials outside intake records.

## 20. Proposed integrations
Start with read-only approved exports and isolated page capture. Add PageSpeed and Search Console after URL policy tests. Introduce social and Ads OAuth only with provider approval, least privilege and revocation handling. Validate provider quotas, storage terms and audit permissions before scheduling work.

## 21. Database architecture
Use the schema in README and migration as a baseline. Add tenant membership and row-level policies before real data. Index tenant plus status and creation time for queues. Attach object-store references and hashes for large evidence. Keep versioned intake, assignment and report snapshots for reproducibility.

## 22. Evidence and validation strategy
For every claim require a resolvable observation in the same audit. Validate schema, asset, collection time and tool identity. Reject a fabricated reference even if its text sounds plausible. Ask reviewers to independently reproduce a stratified sample of critical findings and record precision, omissions and inter-reviewer agreement.

## 23. Failure handling strategy
Run once plus one automatic retry for transient failures. Record each outcome. Never retry missing consent. Continue independent tasks, label partial results and withhold output with no supported findings. In production add jitter, circuit breakers, dead-letter inspection and alerting for repeated failures.

## 24. Duplicate detection strategy
Match canonical asset plus stable issue code. Preserve product query identifiers and conflicting evidence. Keep higher severity and flag disagreements. Review near matches manually. Measure false merges separately from missed duplicates before widening equivalence rules.

## 25. Recommendation prioritisation strategy
Apply the six-factor formula in DECISIONS.md. Validate weights by comparing top recommendations to blind rankings from discipline leads under different primary goals. Inspect sensitivity to a one-point change. A high score with weak evidence calls for validation first.

## 26. Security and privacy considerations
Require SSO, role-based permissions, tenant-scoped queries and server-side approval checks. Encrypt secrets in a managed vault. Rotate and revoke connectors. Restrict crawler egress, deny private, loopback and metadata IPs after DNS resolution and every redirect, cap response bytes and enforce timeouts. Treat page text as untrusted input. Isolate retrieval from tool authority, validate structured output and test prompt injection. Rate-limit requests. Redact logs, monitor anomalous access, audit exports, define retention with legal and test erasure and restore processes.

## 27. Risks and mitigations
| Risk | Control | Stop condition |
|---|---|---|
| Cross-account exposure | Tenant tests and scoped citations | Any leakage |
| Misleading completeness | Explicit coverage and release checklist | Unsupported critical claim |
| Staff over-reliance | Source-first training and independent review | Review bypass |
| Cost growth | Quotas and per-run cap | Exceeded approved budget |
| Provider outage | Limited reports and targeted replay | Repeated timeouts beyond agreed tolerance |

## 28. Business success metrics
Track elapsed intake-to-approval and approval-to-reviewed-report separately. Sum employee active minutes across roles. Calculate completion rate over started runs, failure rate over attempted tasks, evidence coverage over unique findings and acceptance over reviewed recommendations. Track duplicate count, time waiting for access, rework, reviewer overrides and weekly returning managers. Report denominators and missing records.

## 29. ROI measurement methodology
Match manual and assisted cases by scope, complexity and access readiness. Alternate workflow order to reduce learning bias. Capture time diaries and event timestamps, include review and correction time, and blind quality review to workflow. Report medians and ranges, then investigate outliers. Estimate labour value from paired hours saved times approved loaded hourly rates. Subtract inference, API, infrastructure, training and maintenance costs. Divide net benefit by incremental cost only when the denominator is positive. Separate redeployed capacity from cash savings. No observed ROI is claimed.

## 30. Employee adoption strategy
Invite one manager and a reviewer per domain to co-design the checklist. Run in shadow mode with the existing process authoritative. Collect reasons for rejected proposals. Expand only after the lead agrees that quality is maintained and verified effort savings justify operating cost.

## 31. Training and change management
Use a guided success run, a failed social audit and a blocked advertising case. Require participants to locate both homepage citations, identify a coverage gap and explain why a score can be wrong. Provide office hours, a decision log and an escalation owner. Revert to the manual checklist when a safety gate fails.

## 32. POC scope
Browser-only synthetic onboarding, deterministic scoring, failure controls, local chat, print and technical scaffolding. The POC cannot verify a website, grant access, deliver a client report externally or establish actual business performance.

## 33. Production implementation scope
Deliver authenticated accounts, approved connectors, encrypted storage, API jobs, monitoring, evaluation fixtures and formal report release. Separate staging and production. Test backup recovery, stale jobs, prompt abuse, quota failure and deletion before pilot approval.

## 34. Development roadmap
**Initial 6–7 working-day estimate for a narrow production implementation sprint.** This depends on available engineering and reviewer time, approved hosting, an existing identity provider, sandbox credentials, sample exports and a single agreed connector. Provider review and security remediation may extend it. Full production readiness requires subsequent sign-off.

| Day | Deliverable | Exit check |
|---|---|---|
| 1 | Confirm pilot scope, data policy and baseline | Approved fixtures, roles and threat model |
| 2 | Tenant schema, auth and approval API | Cross-tenant and stale-version tests deny access |
| 3 | Queue, durable tasks, deadlines and progress | Restart a worker without duplicate results |
| 4 | Integrate one authorised source, keep other roles labelled | Reproduce evidence and revoke access |
| 5 | Validate one model-assisted summary and reporting API | Reject unsupported citations on fixtures |
| 6 | Connect frontend, deploy staging, run regression and security checks | Walk through partial recovery and rollback |
| 7 | Supervised rehearsal, training and decision review | Named owners accept gates or record blockers |

## 35. Future enhancements
Explore multilingual reports, per-industry scoring calibration, historical comparisons and manager-approved task creation. Evaluate semantic duplicate suggestions only after a labelled benchmark exists. Preserve deterministic merging and a human appeal path.
