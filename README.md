We are building a software for monitoring applications llm’s prompt’s and usage for security purpose to prevent jailbreaks and prompt injections, our main goal is to traget two users, developers and day to day normal application users.

For developer side, we are gonna deploy a custom container for the developer itself such that all the programming will be done inside the container, including port monitoring, file access etc in a secure sandbox. This container is gonna be created based on developer preference either he or she can choose existing project or create a new project and then they can choose their own ide for development. The IDE’s agent will be monitored where it’s SHELL access, commands and applications port, etc and all will be monitored. 

For the Day-to-Day user side, we’re gonna monitor all the API calls and prompts given by the users and the data transfered between the container to the user and preventing data leak. 

For both we’ll have one dashboard in our software application, where we can monitor all the project and development projects.

Again for the day to day user, Where in we can monitor the users of an application which has an LLM, and the users who try to jailbreak the ai for malicious purposes.

For the dashboard I want the UI to be sleek and minimal UI, which has a easy to use flow.

For example lets say there is a small scale business which sells clothes through their online website and this website of theirs has an ai chatbot which has access to everything including the database so that the chatbot can easily answer any user queries regarding any price of a product etc. Now what if there is a rogue user who has malicious intents and uses prompt injection or inputs a file or anything to jailbreak the llm. So to prevent all this, the owner of the site can just download our application (a proper software app like .exe which will have access to everything) and within one click the it will start monitoring everything like 1. Monitor incoming prompts 2. LLM tool calls. 3. Database trasnactions. 4. Monitoring API calls etc. If you have any questions please do ask me.

for prototype we are having two VM with conternaized application in both machines that has DB and LLM , both machines we will show developmnet vulnerabitly by IDE agents or CLI agents and application LLM agent

Software to monitor the LLMs present in different applications.(day to day applications)
1. Monitor incoming prompts 
2. LLM tool calls.
3. Database trasnactions.
4. Monitoring API calls 


Software to monitor IDE LLMs. (developer)
1. System calls 
2. Monitoring SHELLS
3. Tool calls.
4. Untracked usage.
5. Incoming 


