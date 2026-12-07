# Security Policy

## Reporting a vulnerability

Never open a public issue for a vulnerability. Report it privately: on the repository's **Security** tab, select **Report a vulnerability**, with the details and the steps to reproduce it.

We acknowledge each report, and fix the problem with you before any public disclosure.

## Scope

Sibawayh is a static site: no server, no accounts, no forms, no third-party requests, and only small first-party scripts. The scripts keep four values in the browser's local storage, the last lesson opened, the lessons marked as finished, the mark on each practice question, and the theme picked, and send nothing anywhere. Only the live site and `main` are supported.

In scope:

- Script injection, or any way to make a page load or run content from another origin.
- A problem in the build or the GitHub Actions workflows, such as a compromised dependency.

A mistake on a page is not a security issue. Report it in public with the **Content correction** form.
