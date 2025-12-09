// ========================================
// Global State
// ========================================
const state = {
    serverRunning: false,
    variables: [],
    configuredVariables: [],
    pollingInterval: null,
    currentEditNodeId: null
};

// ========================================
// DOM Elements
// ========================================
const elements = {
    // Server controls
    startServerBtn: document.getElementById('start-server-btn'),
    stopServerBtn: document.getElementById('stop-server-btn'),
    serverStatus: document.getElementById('server-status'),
    serverInfo: document.getElementById('server-info'),
    endpointUrl: document.getElementById('endpoint-url'),
    variableCount: document.getElementById('variable-count'),

    // Variable form
    variableForm: document.getElementById('variable-form'),
    varName: document.getElementById('var-name'),
    varType: document.getElementById('var-type'),
    varMode: document.getElementById('var-mode'),
    varValue: document.getElementById('var-value'),

    // Variables list
    variablesContainer: document.getElementById('variables-container'),
    configCount: document.getElementById('config-count'),

    // Monitoring
    refreshBtn: document.getElementById('refresh-btn'),
    monitoringBody: document.getElementById('monitoring-body'),

    // Modal
    editModal: document.getElementById('edit-modal'),
    modalClose: document.getElementById('modal-close'),
    modalCancel: document.getElementById('modal-cancel'),
    modalSave: document.getElementById('modal-save'),
    editValue: document.getElementById('edit-value'),
    editVarName: document.getElementById('edit-var-name'),
    editVarType: document.getElementById('edit-var-type'),

    // Toast
    toastContainer: document.getElementById('toast-container')
};

// ========================================
// API Functions
// ========================================
const API = {
    baseUrl: 'http://localhost:3000/api',

    async startServer(variables) {
        const response = await fetch(`${this.baseUrl}/server/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ variables })
        });
        return await response.json();
    },

    async stopServer() {
        const response = await fetch(`${this.baseUrl}/server/stop`, {
            method: 'POST'
        });
        return await response.json();
    },

    async getVariables() {
        const response = await fetch(`${this.baseUrl}/variables`);
        return await response.json();
    },

    async updateVariable(nodeId, value) {
        const response = await fetch(`${this.baseUrl}/variable/${encodeURIComponent(nodeId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ value })
        });
        return await response.json();
    },

    async getStatus() {
        const response = await fetch(`${this.baseUrl}/status`);
        return await response.json();
    }
};

// ========================================
// Toast Notifications
// ========================================
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <span class="toast-message">${message}</span>
    `;

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========================================
// UI Update Functions
// ========================================
function updateServerStatus(running) {
    state.serverRunning = running;

    const statusIndicator = elements.serverStatus.querySelector('.status-indicator');
    const statusText = elements.serverStatus.querySelector('.status-text');

    if (running) {
        statusIndicator.classList.remove('offline');
        statusIndicator.classList.add('online');
        statusText.textContent = 'Online';
        elements.startServerBtn.disabled = true;
        elements.stopServerBtn.disabled = false;
        elements.refreshBtn.disabled = false;
        elements.serverInfo.classList.remove('hidden');
    } else {
        statusIndicator.classList.remove('online');
        statusIndicator.classList.add('offline');
        statusText.textContent = 'Offline';
        elements.startServerBtn.disabled = false;
        elements.stopServerBtn.disabled = true;
        elements.refreshBtn.disabled = true;
        elements.serverInfo.classList.add('hidden');
    }
}

function renderConfiguredVariables() {
    elements.configCount.textContent = state.configuredVariables.length;

    if (state.configuredVariables.length === 0) {
        elements.variablesContainer.innerHTML = `
            <p class="empty-state">No variables configured yet. Add your first variable above.</p>
        `;
        return;
    }

    elements.variablesContainer.innerHTML = state.configuredVariables.map((v, index) => `
        <div class="variable-item">
            <div class="variable-info">
                <span><strong>Name:</strong> ${v.name}</span>
                <span><strong>Type:</strong> ${v.type}</span>
                <span><strong>Mode:</strong> <span class="variable-badge badge-${v.mode}">${v.mode.toUpperCase()}</span></span>
                <span><strong>Value:</strong> ${v.value}</span>
            </div>
            <button class="btn-remove" onclick="removeVariable(${index})">Remove</button>
        </div>
    `).join('');
}

function renderMonitoringTable() {
    if (!state.serverRunning || state.variables.length === 0) {
        elements.monitoringBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="6">
                    <div class="empty-state">
                        <span class="icon">🚀</span>
                        <p>${state.serverRunning ? 'No variables to monitor' : 'Start the server to begin monitoring'}</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    elements.monitoringBody.innerHTML = state.variables.map(v => `
        <tr>
            <td><code>${v.nodeId}</code></td>
            <td>${v.name}</td>
            <td>${v.type}</td>
            <td><span class="variable-badge badge-${v.mode}">${v.mode.toUpperCase()}</span></td>
            <td><strong>${v.value}</strong></td>
            <td>
                <button 
                    class="btn-edit" 
                    onclick="openEditModal('${v.nodeId}', '${v.name}', '${v.type}', '${v.value}', '${v.mode}')"
                    ${v.mode !== 'rw' ? 'disabled' : ''}
                >
                    Edit
                </button>
            </td>
        </tr>
    `).join('');
}

// ========================================
// Variable Management
// ========================================
function addVariable(e) {
    e.preventDefault();

    const variable = {
        name: elements.varName.value.trim(),
        type: elements.varType.value,
        mode: elements.varMode.value,
        value: elements.varValue.value.trim()
    };

    // Validation
    if (!variable.name || !variable.value) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    // Check for duplicate names
    if (state.configuredVariables.some(v => v.name === variable.name)) {
        showToast('Variable name already exists', 'error');
        return;
    }

    state.configuredVariables.push(variable);
    renderConfiguredVariables();

    // Reset form
    elements.variableForm.reset();

    showToast(`Variable "${variable.name}" added successfully`, 'success');
}

function removeVariable(index) {
    const variable = state.configuredVariables[index];
    state.configuredVariables.splice(index, 1);
    renderConfiguredVariables();
    showToast(`Variable "${variable.name}" removed`, 'info');
}

// ========================================
// Server Control
// ========================================
async function startServer() {
    if (state.configuredVariables.length === 0) {
        showToast('Please add at least one variable before starting the server', 'error');
        return;
    }

    try {
        elements.startServerBtn.disabled = true;
        elements.startServerBtn.innerHTML = '<span class="btn-icon">⏳</span> Starting...';

        const result = await API.startServer(state.configuredVariables);

        if (result.success) {
            updateServerStatus(true);
            elements.endpointUrl.textContent = result.endpoint;
            elements.variableCount.textContent = result.variableCount;

            showToast('Server started successfully!', 'success');

            // Start polling
            startPolling();
        } else {
            showToast(result.message || 'Failed to start server', 'error');
            elements.startServerBtn.disabled = false;
        }
    } catch (error) {
        showToast('Error starting server: ' + error.message, 'error');
        elements.startServerBtn.disabled = false;
    } finally {
        elements.startServerBtn.innerHTML = '<span class="btn-icon">▶️</span> Start Server';
    }
}

async function stopServer() {
    try {
        elements.stopServerBtn.disabled = true;
        elements.stopServerBtn.innerHTML = '<span class="btn-icon">⏳</span> Stopping...';

        const result = await API.stopServer();

        if (result.success) {
            updateServerStatus(false);
            state.variables = [];
            renderMonitoringTable();

            showToast('Server stopped successfully', 'info');

            // Stop polling
            stopPolling();
        } else {
            showToast(result.message || 'Failed to stop server', 'error');
            elements.stopServerBtn.disabled = false;
        }
    } catch (error) {
        showToast('Error stopping server: ' + error.message, 'error');
        elements.stopServerBtn.disabled = false;
    } finally {
        elements.stopServerBtn.innerHTML = '<span class="btn-icon">⏹️</span> Stop Server';
    }
}

// ========================================
// Monitoring & Polling
// ========================================
async function fetchVariables() {
    try {
        const result = await API.getVariables();

        if (result.success) {
            state.variables = result.variables;
            updateServerStatus(result.serverRunning);
            renderMonitoringTable();
        }
    } catch (error) {
        console.error('Error fetching variables:', error);
    }
}

function startPolling() {
    if (state.pollingInterval) {
        clearInterval(state.pollingInterval);
    }

    // Initial fetch
    fetchVariables();

    // Poll every 2 seconds
    state.pollingInterval = setInterval(fetchVariables, 2000);
}

function stopPolling() {
    if (state.pollingInterval) {
        clearInterval(state.pollingInterval);
        state.pollingInterval = null;
    }
}

// ========================================
// Modal Functions
// ========================================
function openEditModal(nodeId, name, type, value, mode) {
    if (mode !== 'rw') return;

    state.currentEditNodeId = nodeId;
    elements.editVarName.textContent = name;
    elements.editVarType.textContent = type;
    elements.editValue.value = value;

    elements.editModal.classList.remove('hidden');
}

function closeEditModal() {
    elements.editModal.classList.add('hidden');
    state.currentEditNodeId = null;
    elements.editValue.value = '';
}

async function saveVariableEdit() {
    const newValue = elements.editValue.value.trim();

    if (!newValue) {
        showToast('Please enter a value', 'error');
        return;
    }

    try {
        const result = await API.updateVariable(state.currentEditNodeId, newValue);

        if (result.success) {
            showToast('Variable updated successfully', 'success');
            closeEditModal();
            fetchVariables();
        } else {
            showToast(result.message || 'Failed to update variable', 'error');
        }
    } catch (error) {
        showToast('Error updating variable: ' + error.message, 'error');
    }
}

// ========================================
// Event Listeners
// ========================================
elements.variableForm.addEventListener('submit', addVariable);
elements.startServerBtn.addEventListener('click', startServer);
elements.stopServerBtn.addEventListener('click', stopServer);
elements.refreshBtn.addEventListener('click', fetchVariables);

elements.modalClose.addEventListener('click', closeEditModal);
elements.modalCancel.addEventListener('click', closeEditModal);
elements.modalSave.addEventListener('click', saveVariableEdit);

// Close modal on background click
elements.editModal.addEventListener('click', (e) => {
    if (e.target === elements.editModal) {
        closeEditModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !elements.editModal.classList.contains('hidden')) {
        closeEditModal();
    }
});

// ========================================
// Initialization
// ========================================
async function init() {
    console.log('🚀 OPC-UA WebApp initialized');

    // Check server status on load
    try {
        const status = await API.getStatus();
        if (status.success && status.serverRunning) {
            updateServerStatus(true);
            elements.endpointUrl.textContent = status.endpoint;
            elements.variableCount.textContent = status.variableCount;
            startPolling();
        }
    } catch (error) {
        console.error('Error checking server status:', error);
    }

    renderConfiguredVariables();
    renderMonitoringTable();
}

// Start the app
init();

// Make removeVariable global for onclick handler
window.removeVariable = removeVariable;
window.openEditModal = openEditModal;
