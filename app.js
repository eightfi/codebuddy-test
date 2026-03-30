// 应用状态
const AppState = {
    tasks: [],
    alarms: [],
    autoSave: true,
    notificationEnabled: false,
    currentTab: 'tasks'
};

// 初始化
function init() {
    loadData();
    renderTasks();
    renderAlarms();
    updateStats();
    initEventListeners();
    initAlarmChecker();
    initDateInputs();
}

// 初始化事件监听
function initEventListeners() {
    // 导航切换
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = item.dataset.tab;
            switchTab(tab);
        });
    });

    // 添加任务表单
    document.getElementById('addTaskForm').addEventListener('submit', handleAddTask);

    // 添加提醒表单
    document.getElementById('addAlarmForm').addEventListener('submit', handleAddAlarm);

    // 筛选器
    document.getElementById('filterPriority').addEventListener('change', renderTasks);
    document.getElementById('filterCategory').addEventListener('change', renderTasks);

    // 提醒时间开关
    document.getElementById('taskHasAlarm').addEventListener('change', (e) => {
        document.getElementById('taskAlarmTime').disabled = !e.target.checked;
    });

    // 设置按钮
    document.getElementById('enableNotificationBtn').addEventListener('click', requestNotificationPermission);
    document.getElementById('autoSaveToggle').addEventListener('change', (e) => {
        AppState.autoSave = e.target.checked;
        saveData();
        showToast(AppState.autoSave ? '自动保存已启用' : '自动保存已关闭', 'info');
    });
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('importBtn').addEventListener('change', importData);
    document.getElementById('clearDataBtn').addEventListener('click', clearAllData);
    document.getElementById('helpBtn').addEventListener('click', showHelp);
}

// 初始化日期输入
function initDateInputs() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('taskDueDate').value = today;
}

// 切换标签页
function switchTab(tab) {
    AppState.currentTab = tab;

    // 更新导航
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === tab);
    });

    // 更新内容
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tab + 'Tab').classList.add('active');

    // 更新统计
    if (tab === 'stats') {
        updateStats();
    }
}

// 加载数据
function loadData() {
    const savedTasks = localStorage.getItem('importantTasks');
    const savedAlarms = localStorage.getItem('importantAlarms');
    const savedAutoSave = localStorage.getItem('autoSave');

    if (savedTasks) {
        AppState.tasks = JSON.parse(savedTasks);
    } else {
        // 默认示例数据
        AppState.tasks = [
            {
                id: Date.now(),
                title: '完成项目报告',
                description: '编写季度项目总结报告，包括数据分析和图表制作',
                priority: 'high',
                category: '工作',
                dueDate: new Date().toISOString().split('T')[0],
                hasAlarm: true,
                alarmTime: '14:00',
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: Date.now() + 1,
                title: '购买生活用品',
                description: '牛奶、鸡蛋、面包、水果、蔬菜',
                priority: 'medium',
                category: '个人',
                dueDate: new Date().toISOString().split('T')[0],
                hasAlarm: false,
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: Date.now() + 2,
                title: '健身计划',
                description: '每周三次健身房锻炼，每次1小时',
                priority: 'low',
                category: '健康',
                dueDate: new Date().toISOString().split('T')[0],
                hasAlarm: true,
                alarmTime: '19:00',
                completed: true,
                createdAt: new Date().toISOString()
            }
        ];
    }

    if (savedAlarms) {
        AppState.alarms = JSON.parse(savedAlarms);
    } else {
        // 默认提醒
        AppState.alarms = [
            {
                id: Date.now(),
                title: '早会',
                time: '09:00',
                repeat: 'daily',
                note: '每日团队站会',
                enabled: true
            },
            {
                id: Date.now() + 1,
                title: '午休提醒',
                time: '12:00',
                repeat: 'daily',
                note: '该吃午饭了',
                enabled: true
            }
        ];
    }

    if (savedAutoSave !== null) {
        AppState.autoSave = savedAutoSave === 'true';
        document.getElementById('autoSaveToggle').checked = AppState.autoSave;
    }

    // 检查通知权限
    if ('Notification' in window && Notification.permission === 'granted') {
        AppState.notificationEnabled = true;
        updateNotificationButton();
    }
}

// 保存数据
function saveData() {
    if (AppState.autoSave) {
        localStorage.setItem('importantTasks', JSON.stringify(AppState.tasks));
        localStorage.setItem('importantAlarms', JSON.stringify(AppState.alarms));
        localStorage.setItem('autoSave', AppState.autoSave);
    }
}

// 渲染任务列表
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const filterPriority = document.getElementById('filterPriority').value;
    const filterCategory = document.getElementById('filterCategory').value;

    let filteredTasks = AppState.tasks;

    if (filterPriority) {
        filteredTasks = filteredTasks.filter(t => t.priority === filterPriority);
    }
    if (filterCategory) {
        filteredTasks = filteredTasks.filter(t => t.category === filterCategory);
    }

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    taskList.innerHTML = filteredTasks.map(task => `
        <div class="task-card ${task.priority}-priority ${task.completed ? 'completed' : ''}">
            <div class="task-header">
                <input type="checkbox" class="task-checkbox" 
                    ${task.completed ? 'checked' : ''} 
                    onchange="toggleTaskComplete(${task.id})">
                <span class="task-title">${escapeHtml(task.title)}</span>
                <span class="priority-badge priority-${task.priority}">
                    ${getPriorityLabel(task.priority)}
                </span>
                <div class="task-actions">
                    <button class="btn btn-icon btn-secondary" onclick="editTask(${task.id})" title="编辑">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-icon btn-danger" onclick="deleteTask(${task.id})" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ''}
            <div class="task-meta">
                <span><i class="fas fa-calendar"></i> ${formatDate(task.dueDate)}</span>
                <span><i class="fas fa-tags"></i> ${task.category}</span>
                ${task.hasAlarm ? `<span><i class="fas fa-bell"></i> ${task.alarmTime}</span>` : ''}
            </div>
        </div>
    `).join('');
}

// 添加任务
function handleAddTask(e) {
    e.preventDefault();

    const title = document.getElementById('taskTitle').value.trim();
    if (!title) {
        showToast('请输入事务标题', 'error');
        return;
    }

    const hasAlarm = document.getElementById('taskHasAlarm').checked;
    const task = {
        id: Date.now(),
        title: title,
        description: document.getElementById('taskDescription').value.trim(),
        priority: document.getElementById('taskPriority').value,
        category: document.getElementById('taskCategory').value,
        dueDate: document.getElementById('taskDueDate').value,
        hasAlarm: hasAlarm,
        alarmTime: hasAlarm ? document.getElementById('taskAlarmTime').value : '',
        completed: false,
        createdAt: new Date().toISOString()
    };

    AppState.tasks.push(task);
    saveData();
    renderTasks();
    updateStats();
    resetTaskForm();
    switchTab('tasks');
    showToast('事务添加成功', 'success');

    // 如果设置了提醒，自动添加到提醒列表
    if (hasAlarm) {
        const alarm = {
            id: Date.now() + 1,
            title: `提醒: ${title.substring(0, 20)}`,
            time: task.alarmTime,
            repeat: '',
            note: task.description.substring(0, 50) || '事务提醒',
            enabled: true
        };
        AppState.alarms.push(alarm);
        saveData();
        renderAlarms();
    }
}

// 重置任务表单
function resetTaskForm() {
    document.getElementById('addTaskForm').reset();
    document.getElementById('taskAlarmTime').disabled = true;
    document.getElementById('taskDueDate').value = new Date().toISOString().split('T')[0];
}

// 切换任务完成状态
function toggleTaskComplete(id) {
    const task = AppState.tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveData();
        renderTasks();
        updateStats();
        showToast(task.completed ? '任务已完成' : '任务已标记为未完成', 'success');
    }
}

// 编辑任务
function editTask(id) {
    const task = AppState.tasks.find(t => t.id === id);
    if (!task) return;

    // 填充表单
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskCategory').value = task.category;
    document.getElementById('taskDueDate').value = task.dueDate;
    document.getElementById('taskHasAlarm').checked = task.hasAlarm;
    document.getElementById('taskAlarmTime').value = task.alarmTime;
    document.getElementById('taskAlarmTime').disabled = !task.hasAlarm;

    // 删除原任务
    AppState.tasks = AppState.tasks.filter(t => t.id !== id);
    saveData();
    renderTasks();
    updateStats();
    switchTab('add');
}

// 删除任务
function deleteTask(id) {
    if (!confirm('确定要删除这个事务吗？')) return;

    AppState.tasks = AppState.tasks.filter(t => t.id !== id);
    saveData();
    renderTasks();
    updateStats();
    showToast('事务已删除', 'success');
}

// 渲染提醒列表
function renderAlarms() {
    const alarmList = document.getElementById('alarmList');

    if (AppState.alarms.length === 0) {
        alarmList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bell-slash"></i>
                <p>暂无提醒设置</p>
                <button class="btn btn-primary" onclick="showAddAlarmModal()">添加第一个提醒</button>
            </div>
        `;
        return;
    }

    alarmList.innerHTML = AppState.alarms.map(alarm => `
        <div class="alarm-card">
            <div class="alarm-icon">
                <i class="fas fa-bell"></i>
            </div>
            <div class="alarm-info">
                <h4>${escapeHtml(alarm.title)}</h4>
                <p>
                    <i class="fas fa-clock"></i> ${alarm.time}
                    ${alarm.repeat ? ` · <i class="fas fa-repeat"></i> ${getRepeatLabel(alarm.repeat)}` : ''}
                    ${alarm.note ? ` · ${escapeHtml(alarm.note)}` : ''}
                </p>
            </div>
            <label class="switch">
                <input type="checkbox" ${alarm.enabled ? 'checked' : ''} 
                    onchange="toggleAlarm(${alarm.id})">
                <span class="slider"></span>
            </label>
            <button class="btn btn-icon btn-danger" onclick="deleteAlarm(${alarm.id})" title="删除">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

// 显示添加提醒弹窗
function showAddAlarmModal() {
    document.getElementById('addAlarmModal').classList.add('active');
}

// 关闭添加提醒弹窗
function closeAddAlarmModal() {
    document.getElementById('addAlarmModal').classList.remove('active');
    document.getElementById('addAlarmForm').reset();
}

// 添加提醒
function handleAddAlarm(e) {
    e.preventDefault();

    const title = document.getElementById('alarmTitle').value.trim();
    if (!title) {
        showToast('请输入提醒标题', 'error');
        return;
    }

    const alarm = {
        id: Date.now(),
        title: title,
        time: document.getElementById('alarmTime').value,
        repeat: document.getElementById('alarmRepeat').value,
        note: document.getElementById('alarmNote').value.trim(),
        enabled: true
    };

    AppState.alarms.push(alarm);
    saveData();
    renderAlarms();
    updateStats();
    closeAddAlarmModal();
    showToast('提醒添加成功', 'success');
}

// 切换提醒状态
function toggleAlarm(id) {
    const alarm = AppState.alarms.find(a => a.id === id);
    if (alarm) {
        alarm.enabled = !alarm.enabled;
        saveData();
        updateStats();
        showToast(`提醒${alarm.enabled ? '已启用' : '已禁用'}`, 'info');
    }
}

// 删除提醒
function deleteAlarm(id) {
    if (!confirm('确定要删除这个提醒吗？')) return;

    AppState.alarms = AppState.alarms.filter(a => a.id !== id);
    saveData();
    renderAlarms();
    updateStats();
    showToast('提醒已删除', 'success');
}

// 更新统计
function updateStats() {
    const total = AppState.tasks.length;
    const completed = AppState.tasks.filter(t => t.completed).length;
    const highPriority = AppState.tasks.filter(t => t.priority === 'high').length;
    const activeAlarms = AppState.alarms.filter(a => a.enabled).length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statCompleted').textContent = completed;
    document.getElementById('statHigh').textContent = highPriority;
    document.getElementById('statAlarms').textContent = activeAlarms;

    // 更新图表
    const highCount = AppState.tasks.filter(t => t.priority === 'high').length;
    const mediumCount = AppState.tasks.filter(t => t.priority === 'medium').length;
    const lowCount = AppState.tasks.filter(t => t.priority === 'low').length;
    const maxCount = Math.max(highCount, mediumCount, lowCount, 1);

    document.getElementById('chartHigh').style.width = (highCount / maxCount * 100) + '%';
    document.getElementById('chartMedium').style.width = (mediumCount / maxCount * 100) + '%';
    document.getElementById('chartLow').style.width = (lowCount / maxCount * 100) + '%';

    document.getElementById('chartHighValue').textContent = highCount;
    document.getElementById('chartMediumValue').textContent = mediumCount;
    document.getElementById('chartLowValue').textContent = lowCount;

    // 更新通知按钮
    updateNotificationButton();
}

// 请求通知权限
function requestNotificationPermission() {
    if (!('Notification' in window)) {
        showToast('您的浏览器不支持通知功能', 'error');
        return;
    }

    Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
            AppState.notificationEnabled = true;
            showToast('通知权限已启用', 'success');
        } else {
            showToast('通知权限被拒绝', 'error');
        }
        updateNotificationButton();
    });
}

// 更新通知按钮状态
function updateNotificationButton() {
    const btn = document.getElementById('enableNotificationBtn');
    if (AppState.notificationEnabled) {
        btn.textContent = '已启用';
        btn.disabled = true;
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
    }
}

// 初始化提醒检查
function initAlarmChecker() {
    // 每分钟检查一次
    setInterval(checkAlarms, 60000);
    // 初始检查
    checkAlarms();
}

// 检查提醒
function checkAlarms() {
    if (!AppState.notificationEnabled) return;

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    AppState.alarms.forEach(alarm => {
        if (alarm.enabled && alarm.time === currentTime) {
            // 发送通知
            new Notification('⏰ ' + alarm.title, {
                body: alarm.note || '时间到了！',
                icon: 'https://cdn-icons-png.flaticon.com/512/3601/3601638.png'
            });

            // 播放提示音
            playAlarmSound();
        }
    });
}

// 播放提示音
function playAlarmSound() {
    try {
        const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
        audio.play().catch(() => {
            // 自动播放被阻止，静默处理
        });
    } catch (e) {
        console.log('播放提示音失败:', e);
    }
}

// 导出数据
function exportData() {
    const data = {
        tasks: AppState.tasks,
        alarms: AppState.alarms,
        exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('数据导出成功', 'success');
}

// 导入数据
function importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (data.tasks && data.alarms) {
                AppState.tasks = data.tasks;
                AppState.alarms = data.alarms;
                saveData();
                renderTasks();
                renderAlarms();
                updateStats();
                showToast('数据导入成功', 'success');
            } else {
                showToast('文件格式不正确', 'error');
            }
        } catch (error) {
            showToast('文件解析失败', 'error');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// 清除所有数据
function clearAllData() {
    if (!confirm('确定要清除所有数据吗？此操作不可恢复！')) return;

    AppState.tasks = [];
    AppState.alarms = [];
    saveData();
    renderTasks();
    renderAlarms();
    updateStats();
    showToast('所有数据已清除', 'success');
}

// 显示帮助
function showHelp() {
    alert('帮助信息：\n\n1. 事务列表 - 查看和管理您的事务\n2. 添加事务 - 创建新的事务记录\n3. 闹钟提醒 - 设置定时提醒\n4. 统计概览 - 查看任务统计\n5. 设置 - 配置通知和数据备份\n\n数据会自动保存到浏览器本地存储。');
}

// 显示关于
function showAbout() {
    document.getElementById('aboutModal').classList.add('active');
}

// 关闭关于弹窗
function closeAboutModal() {
    document.getElementById('aboutModal').classList.remove('active');
}

// 显示Toast提示
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? 'fa-check-circle' :
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';

    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// 工具函数
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function getPriorityLabel(priority) {
    const labels = { high: '高', medium: '中', low: '低' };
    return labels[priority] || priority;
}

function getRepeatLabel(repeat) {
    const labels = { daily: '每天', weekly: '每周', monthly: '每月', yearly: '每年' };
    return labels[repeat] || repeat;
}

// 启动应用
document.addEventListener('DOMContentLoaded', init);