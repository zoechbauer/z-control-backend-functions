# Documentation Overview: z&#8209;control Backend Functions App

The [docs](.) folder contains categorized guides, and best practices for developing, building, and deploying the z&#8209;control Backend Function Project using Google Firebase.

## A. Programming

- **[todo-list-environment-programmer-devices.md](./todo-list-environment-programmer-devices.md)**  
  Checklist for updating environment variables and programmer device UIDs, including required steps for Firestore user mapping updates.

- **[coding-guidelines.md](./coding-guidelines.md)**  
  Clean code principles and best practices for naming, functions, error handling, formatting, and testing.

- **[npm-dependency-workflow.md](./npm-dependency-workflow.md)**  
  Fresh-clone setup, lockfile rules, dependency maintenance, npm audit handling, and commit/release checklists.

- **[why-use-runInInjectionContext.md](./why-use-runInInjectionContext.md)**  
  Explanation of the importance of using `runInInjectionContext` in Angular for proper dependency injection and change detection in asynchronous or external code.

- **[changed-folder-structure.txt](./changed-folder-structure.txt)**  
  Documents the recent reorganization of the functions/src folder, and compares the previous and current layouts.

- **[GitHub-Copilot-in-VSCode.md](./GitHub-Copilot-in-VSCode.md)**  
Practical guidance on using GitHub Copilot in VS Code to improve development speed and productivity.

## B. Unit Testing

Guides for setting up, running, and improving unit tests with Vitest, including practical fixes and learning resources.

- **[functions-vitest-setup.md](./unit-tests/functions-vitest-setup.md)**  
  Step-by-step guide for setting up Vitest in a Firebase project, including installation, configuration, and running tests.

- **[jasmine-vs-vitest.md](./unit-tests/jasmine-vs-vitest.md)**  
  Compares Jasmine and Vitest for Angular projects, including features, performance, ecosystem, and when to choose each option.

- **[unit-testing-learning-roadmap.md](./unit-tests/unit-testing-learning-roadmap.md)**  
  A structured roadmap for mastering Angular unit testing, with recommended docs, courses, and hands-on practice steps.

- **[unit-testing-quick-reference.md](./unit-tests/unit-testing-quick-reference.md)**  
  A compact command reference for running and troubleshooting Angular unit tests with Karma and Jasmine.

- **[test-types-fe-be.md](./unit-tests/test-types-fe-be.md)**  
  Overview of different test types for frontend and backend, with examples and best practices for each.

## C. Google Firebase API

- **[firebase-config-enviroment-files.md](./firebase-config-enviroment-files.md)**  
  Instructions for managing Firebase configuration using environment files to keep credentials out of source control. Includes local setup, usage, and security notes.

- **[firebase-functions-esm-build-guide.md](./firebase-functions-esm-build-guide.md)**  
  Step-by-step guide for building Firebase Functions with ESM, native fetch, and strict type isolation in a monorepo. Includes troubleshooting for TypeScript and module issues.

- **[firebase-codebase-runtime-and-appid-security.md](./firebase-codebase-runtime-and-appid-security.md)**  
  Answers the questions:
  1. What does Firebase Functions deploy transfer: compiled files only, or also source files?
  2. If appId can be changed in FE payload, how should backend validation be designed?

- **[firebase-functions-multi-app-deploy-playbook.md](./firebase-functions-multi-app-deploy-playbook.md)**  
  Best practices for deploying multiple apps to the same Firebase project, including deployment safety, shared codebase management, and CI guardrails.

- **[firebase-functions-setup-and-deploy.md](./firebase-functions-setup-and-deploy.md)**  
  Comprehensive guide for setting up and deploying Firebase Functions, including project initialization, codebase structure, deployment commands, and best practices for safe deployments.

- **[firestore-backup-restore-guide.md](./firestore-backup-restore-guide.md)**  
  Guide for backing up and restoring Firestore collections for z-control applications. Includes backup and restore methods, and best practices.

- **[firestore-export-import-troubleshooting.md](./firestore-export-import-troubleshooting.md)**  
  Troubleshooting guide for Firestore export and import operations, including common errors, solutions, and best practices for data integrity and consistency.

- **[fe-be-regression-checklist.md](./fe-be-regression-checklist.md)**  
  Release checklist for validating frontend/backend integration between setup and translator flows, including emulator startup, callable success, Firestore updates, appId contract checks, and deployment safety.

- **[local-testing-guide-secureTranslate.md](./local-testing-guide-secureTranslate.md)**  
  How to test the SecureTranslate Cloud Function locally using the Firebase Emulator Suite and dotenv for environment variables. Includes curl examples, debugging, and troubleshooting steps.

- **[firestore-staging-test.md](./firestore-staging-test.md)**  
  New changes of Firestore security rules and Cloud Functions should be thoroughly tested with Firebase Emulator Suite and in this staging environment (z-control-staging) before being promoted to production.

## D. z-control GitHub Analytics

- **[github-analytics-architecture.md](./github-analytics-architecture.md)**  
  Detailed architecture document for the GitHub Analytics feature, covering data fetching, Firestore storage structure, shared constants, and local testing instructions.

- **[github-analytics-test-locally.md](./github-analytics-test-locally.md)**  
  Instructions for testing the GitHub Analytics Cloud Function locally using the Firebase Emulator Suite, including environment variable setup and curl examples.

- **[github-analytics-explanation.md](./github-analytics-explanation.md)**  
  Explanation of GitHub Analytics metrics, including clones, unique clones, visitors, and unique visitors. Provides examples and clarifies how GitHub counts these metrics.

## E. Java Versions

- **[used-java-versions.md](./used-java-versions.md)**  
  Explanation of the Java versions used in this repository.

---

Each document is self-contained and addresses a specific aspect of the app's development or deployment. For more information, click a document title above to open the relevant Markdown file in this folder.

---

## 📢 Note

For project-wide tools (such as backup scripts), see the `/tools` folder in the project root.
