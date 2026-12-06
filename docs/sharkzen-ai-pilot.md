# SHARKZEN AI pilot — activation checklist
Status: disabled. No external generation authorized.
- Verify current provider API contract, model pricing and data handling terms.
- Configure dedicated server-only credentials and provider project.
- Use synthetic catalog and fixed prompts for initial tests; no real prospect data.
- Require explicit administrator authorization and a positive global request cap.
- Verify quota reservation under concurrent requests and failure scenarios.
- Test provider timeout, refusal, malformed output and rate limits using mocks.
- Require separate authorization for any external processing of real customer data.
- Keep public endpoint preview-only until these checks pass.
- Never automatically send generated drafts.
- Record aggregate usage without storing secrets or raw prompts in logs.
- Define rollback: disable provider flag and set global request cap to zero.
