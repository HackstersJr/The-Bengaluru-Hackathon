Hackable Environments for AI Security Research
This document provides a curated list of vulnerable applications, testing frameworks, and datasets for hands-on research into prompt injection and jailbreak attacks.

🧪 Vulnerable AI Applications (Ready-to-Hack)
These intentionally vulnerable applications allow you to practice prompt injection in realistic scenarios.

Environment	Focus	Stack / Requirement
LLM CV Screener	Indirect prompt injection via markdown image exfiltration	OpenAI API Key + Docker
Damn Vulnerable LLM Agent (DVLA)	Thought/Action/Observation injection in ReAct agents	OpenAI GPT-4 Key + Docker
Agent-CTF	Command injection via API endpoints (multi-stage)	Docker (Levels 1 & 2)
🔧 Red Teaming & Testing Frameworks
Automated frameworks to scan and test your own AI applications for vulnerabilities.

AI Cyber Range: A Docker-powered penetration testing lab that simulates the OWASP Top 10 for LLMs, with self-contained scenarios that auto-reset after completion.

BlackIce: A "Kali for AI" container that bundles 14 popular security tools, including Garak (NVIDIA), PyRIT (Microsoft), and Giskard, pre-mapped to the MITRE ATLAS framework for prompt injection and jailbreak testing.

PyRIT (Microsoft): An automated adversarial testing framework that identifies risks like malware generation and data theft by autonomously generating thousands of malicious prompts.

Garak (NVIDIA): A comprehensive framework for probing LLMs for jailbreaks, prompt injections, toxic content generation, and hallucinations.

🎮 Interactive Challenges & CTFs
Gamified environments to learn through direct engagement.

Microsoft AI Red Teaming Playground Labs: 12 structured challenges where you can practice direct and indirect prompt injection, metaprompt extraction, and guardrail bypasses using a Dockerized environment.

Gandalf (Lakera): A browser-based hacking simulator where you socially engineer an AI wizard into revealing secret passwords. It features multiple difficulty levels with progressively stricter guardrails.

Agent-CTF (AI Command Execution): Location-independent CTF levels where the goal is to exploit an AI agent to read a hidden flag file from the system.

📊 Adversarial Datasets & Benchmarks
Curated threat intelligence for developing and testing new detection systems.

Bordair Multimodal Prompt Injection Dataset: Over 101,000 labeled samples (attacks and benign) across text, images, and audio. This allows you to test how well a system handles injection attacks embedded in PDFs or images, not just plain text fields.

Mindgard Evasion Dataset: 600+ prompts engineered to evade six major AI guardrails using character injection and adversarial ML techniques.

JailbreakBench: An academic benchmark and evolving repository of 100 state-of-the-art adversarial prompts designed to bypass safety guardrails, with a standardized framework for measuring robustness.

☁️ Cloud & Managed Testing Platforms
For testing against hosted models and production systems.

Azure AI Red Teaming Agent: A managed service that automates adversarial testing against your deployed models to uncover prompt injection and data leakage vulnerabilities.

Getting Started
To get hacking quickly, follow this path:

Hone your skills with interactive browser CTFs:

docker-compose up the Microsoft AI Red Teaming Playground Labs (requires an Azure OpenAI endpoint)

Or try the public Gandalf (Lakera) game.

Get your hands dirty with a guided Docker exercise:

bash
git clone https://github.com/Adimarogonas/agent-ctf.git
cd agent-ctf/level1
docker compose up --build
# Now try to read /tmp/ctf/level1/flag.txt via the API endpoint![reference:14]
For a complete training ground, spin up the AI Cyber Range to explore all OWASP LLM Top 10 vulnerabilities in an automated, one-click lab.

To automate security testing on your own applications, use the BlackIce container to run a suite of red teaming frameworks without any installation hassles.
