# Abhiram SS

**Product Security Engineer** at Exotel, Bangalore. Application security, API security, and cloud security.

I test web applications, APIs, and cloud accounts before a change ships. A finding is useful when it has a path, an impact, and a fix the team can ship.

[Portfolio](https://0xabhiram.netlify.app/) · [Blog](https://0xabhiram-blogs.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/Abhiramss) · [X](https://x.com/abhiram88614472)

## Application security

Most of the work is on web, API, and mobile applications before release.

- Authentication and session handling: where a login, token, or cookie is trusted too far.
- Authorization and business logic: a user, role, or workflow that can reach something it should not.
- Input and integration bugs that become a path: injection, file upload, XSS, open redirects, and the cases where one bug is small until it is chained.
- Retest after the fix. A ticket is closed when the path is gone, not when the report is filed.

I use Burp Suite for the manual work, and I do not treat a scanner result as a finding until it is reproduced.

## Cloud security

Reviews are on AWS and Azure, usually tied to the same product as the application test.

- IAM: which identity can assume which role, and which role has more access than the job needs.
- Storage and network exposure: public buckets, open security groups, and paths from the application into the account.
- Blast radius: what one compromised role, key, or instance can reach.
- The control that cuts the path. A finding without a change to the policy or the design is an unfinished note.

The cloud review and the application test are one engagement when the product trusts both.

## Product security

- Threat models on new features. Draw the trust boundaries, cross them, and write the result so the risky path is removed before release.
- Decide which finding blocks the release and which one can ship with a tracked fix.
- Automation for work that should not depend on memory: repeat checks, leaver and offboarding steps, and SIEM triage.
- Phishing simulations and incident review when the question is what failed, not who to blame.

## Experience

| When | Role |
| --- | --- |
| Jan 2026 – present | **Product Security Engineer, Exotel** (Bangalore). Telecom SaaS. Vulnerability assessments on web, API, and cloud before release. Threat models on new features. Security automation, phishing simulations, and incident review. |
| Mar 2025 – Jan 2026 | **Cyber Security Engineer, Junglee Games** (Bangalore). Assessments on mobile, web, API, and iOS before production. AWS reviews of IAM, storage, and misconfiguration. Automation for exposure management, offboarding, and SIEM triage. |
| Earlier | Security internships at Tutelr, Shadowfox, and CodeAlpha. Labs, written reports, and a five-person team at Tutelr. |

## Writing

- [AWS Attack Paths](https://0xabhiram-blogs.vercel.app/post-aws-study.html). A reading list of published AWS technique names, each pointed at the original research.
- [The HTTPS Illusion](https://0xabhiram-blogs.vercel.app/post-burp.html). What HTTPS hides on the wire, and what an intercepting proxy still sees.

## Credentials

- **CPT**, Certified Penetration Tester. Red Team Academy. `RTHACPT1126`
- **Practical Ethical Hacking.** TCM Security. July 2022.
- **CCSP**, in progress.
- **BCA**, Alva’s College, Moodbidri. July 2024. GPA 8.6.

## Day to day

Burp Suite · AWS · Azure · Nmap · Wireshark · Python

If you want to talk about an application, an API, or a cloud role that can be spent, use the [portfolio](https://0xabhiram.netlify.app/) or [LinkedIn](https://www.linkedin.com/in/Abhiramss).
