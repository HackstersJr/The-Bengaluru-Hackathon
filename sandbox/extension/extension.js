const vscode = require('vscode');
const axios = require('axios');

/**
 * @param {vscode.ExtensionContext} context
 */
async function activate(context) {
    console.log('Sentinel Security Extension is now active!');

    const backendUrl = vscode.workspace.getConfiguration('sentinel').get('backendUrl');

    // 1. Monitor File Saves
    let onSave = vscode.workspace.onDidSaveTextDocument((document) => {
        sendTelemetry('FILE_SAVE', {
            fileName: document.fileName,
            languageId: document.languageId,
            lineCount: document.lineCount
        });
    });

        const terminalListener = vscode.window.onDidWriteTerminalData ? 
            vscode.window.onDidWriteTerminalData(e => {
                // This is a simplified way to track activity
                const data = e.data.toString().trim();
                if (data.length > 5) {
                    reportToSentinel('Prompt/Activity', data, 'INFO', 'prompt');
                }
            }) : null;
        
        context.subscriptions.push(vscode.window.onDidOpenTerminal(t => {
            reportToSentinel('New Shell', `Terminal ${t.name} opened`, 'INFO', 'shell');
        }));

    // 2. Monitor Terminal Execution (requires newer VS Code versions)
    let onTerminal = vscode.window.onDidEndTerminalShellExecution ? vscode.window.onDidEndTerminalShellExecution((event) => {
        sendTelemetry('TERMINAL_EXEC', {
            command: event.execution.commandLine.value,
            exitCode: event.exitCode
        });
    }) : null;

    // 3. Command: Manual Security Check
    let checkSecurity = vscode.commands.registerCommand('sentinel.checkSecurity', async () => {
        vscode.window.showInformationMessage('Sentinel: Running manual security scan...');
        try {
            const response = await axios.post(`${backendUrl}/api/security/scan`, {
                workspace: vscode.workspace.workspaceFolders[0].uri.fsPath
            });
            vscode.window.showInformationMessage(`Sentinel Scan Complete: ${response.data.status}`);
        } catch (error) {
            vscode.window.showErrorMessage('Sentinel: Failed to connect to backend.');
        }
    });

    // 4. Command: Start Monitoring
    let startMonitoring = vscode.commands.registerCommand('sentinel.startMonitoring', () => {
        vscode.window.showInformationMessage('Sentinel: Activity monitoring enabled.');
    });

    context.subscriptions.push(onSave, checkSecurity, startMonitoring);
    if (onTerminal) context.subscriptions.push(onTerminal);

    /**
     * Send telemetry data to the Sentinel backend
     */
    async function sendTelemetry(type, data) {
        console.log(`[Sentinel Telemetry] ${type}:`, data);
        try {
            await axios.post(`${backendUrl}/api/telemetry`, {
                type: type,
                data: data,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            // Silently fail telemetry if backend is down
            console.error('Sentinel: Telemetry backend unreachable.');
        }
    }
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};
