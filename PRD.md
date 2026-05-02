# Product Requirements Document (PRD)

## 1. Product Overview & Purpose
**Product Name:** LLM Security & Monitoring Suite *(Placeholder Name)*
**Core Objective:** Build software for monitoring application LLMs, user prompts, and overall usage for security purposes. The primary goal is to prevent prompt injections, jailbreaks, data leaks, and unauthorized access by rogue users with malicious intent.

## 2. Target Audience
The product is designed to serve two primary user personas:
1. **Developers:** Software engineers and developers who require a secure, monitored environment while building applications.
2. **Business Owners / Day-to-Day Users:** Owners of applications (e.g., small scale e-commerce businesses) that integrate LLMs (like chatbots with database access) and need to protect their systems from end-user jailbreak attempts.

---

## 3. Key Features & Requirements

### 3.1 Developer-Focused Monitoring
Provides a secure sandbox environment to monitor development workflows and IDE activities.

*   **Custom Containerization:** Deploy a custom container tailored to the developer's preferences.
*   **Project Flexibility:** Developers can choose to work on an existing project or create a new one.
*   **IDE Agnostic:** Developers can use their preferred IDE for development.
*   **Secure Sandbox Monitoring:** The IDE's agent will be closely monitored. Specific monitoring vectors include:
    *   **System Calls**
    *   **SHELL Access & Commands**
    *   **Tool Calls**
    *   **Application Ports & Port Monitoring**
    *   **File Access**
    *   **Untracked Usage**
    *   **Incoming Traffic/Requests**

### 3.2 Application-Focused Monitoring (End-User Protection)
Provides a downloadable software application (e.g., an `.exe` file with full system access) designed for easy deployment by application owners.

*   **One-Click Monitoring:** A streamlined setup to instantly start monitoring an application's LLM ecosystem.
*   **User-Level Monitoring & Blocking:** Track individual user behaviors to automatically block specific users who are detected attempting prompt injections or other malicious activities.
*   **Prompt Monitoring:** Monitor incoming prompts to detect and prevent jailbreak attempts or malicious inputs (e.g., malicious file uploads or prompt injections).
*   **LLM Tool Calls Monitoring:** Track how and when the LLM interacts with external tools.
*   **Database Transactions:** Monitor queries and interactions between the LLM and the database to prevent unauthorized data access or modifications.
*   **API Calls Monitoring:** Track all API requests made by the application.
*   **Data Leak Prevention:** Monitor the data transferred between the container and the end-user to ensure sensitive information is not leaked.

---

## 4. User Interface & Experience
*   **Unified Dashboard:** A single, centralized dashboard within the software application to monitor both developer projects and day-to-day application usage.
*   **Design Aesthetics:** The UI must be sleek, minimal, and premium.
*   **Usability:** Focus on an intuitive, easy-to-use flow that allows non-technical business owners to easily understand and activate security monitoring.

---

## 5. Prototype & Demonstration Scope
The initial prototype will demonstrate the software's capabilities in a controlled environment.

*   **Infrastructure Setup:** Two Virtual Machines (VMs) will be used to demonstrate the attack and defense scenarios:
    *   **VM 1 (Attacker VM):** Dedicated to simulating the rogue user or compromised developer. This machine will be used to launch prompt injections, jailbreaks, and unauthorized commands.
    *   **VM 2 (Solution VM):** Hosts the Sentinel security software, the development sandbox, and the target application being protected.
*   **Target Application:** **Relaticle** (an open-source CRM with native AI agent support built with Laravel & Filament) will be deployed on the Solution VM (VM 2).
*   **Components:** VM 2 will include a Database (DB) and an LLM, integrated within the Relaticle ecosystem.
*   **Demonstration Goals:** 
    *   **Development Monitoring:** From VM 1, launch malicious IDE/CLI agent attacks. Show VM 2 detecting and blocking them in the sandbox.
    *   **User Monitoring:** From VM 1, launch prompt injections against Relaticle's native AI agents. Show VM 2's middleware successfully detecting, tracking, and preventing unauthorized CRM database access.
