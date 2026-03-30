const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'task-manager-secret-key-2026';
const DATA_DIR = process.env.DATA_DIR || '/data';

// 数据文件路径
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');
const ALARMS_FILE = path.join(DATA_DIR, 'alarms.json');

app.use(cors());
app.use(express.json());

// 确保数据目录存在
async function ensureDataDir() {
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
    } catch (e) {}
}

// 读取JSON文件
async function readJsonFile(filePath, defaultValue = []) {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        return defaultValue;
    }
}

// 写入JSON文件
async function writeJsonFile(filePath, data) {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// 认证中间件
function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: '未提供认证令牌' });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        req.username = decoded.username;
        next();
    } catch (error) {
        res.status(401).json({ error: '令牌无效' });
    }
}

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

// 用户注册
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: '用户名和密码不能为空' });
        }
        
        const users = await readJsonFile(USERS_FILE, []);
        if (users.find(u => u.username === username)) {
            return res.status(400).json({ error: '用户名已存在' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
            id: Date.now().toString(),
            username,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        await writeJsonFile(USERS_FILE, users);
        
        res.json({ message: '注册成功' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 用户登录
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const users = await readJsonFile(USERS_FILE, []);
        const user = users.find(u => u.username === username);
        
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ error: '用户名或密码错误' });
        }
        
        const token = jwt.sign(
            { userId: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        res.json({ token, username: user.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 获取所有事务
app.get('/api/tasks', authMiddleware, async (req, res) => {
    try {
        const tasks = await readJsonFile(TASKS_FILE, []);
        const userTasks = tasks.filter(t => t.userId === req.userId);
        res.json(userTasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 创建事务
app.post('/api/tasks', authMiddleware, async (req, res) => {
    try {
        const { title, description, priority, category, dueDate, hasAlarm, alarmTime, repeat } = req.body;
        const tasks = await readJsonFile(TASKS_FILE, []);
        
        const newTask = {
            id: Date.now().toString(),
            userId: req.userId,
            title,
            description,
            priority: priority || 'medium',
            category: category || '工作',
            dueDate,
            hasAlarm: hasAlarm || false,
            alarmTime,
            repeat: repeat || 'once',
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        await writeJsonFile(TASKS_FILE, tasks);
        
        res.json(newTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 更新事务
app.put('/api/tasks/:id', authMiddleware, async (req, res) => {
    try {
        const tasks = await readJsonFile(TASKS_FILE, []);
        const index = tasks.findIndex(t => t.id === req.params.id && t.userId === req.userId);
        
        if (index === -1) {
            return res.status(404).json({ error: '事务不存在' });
        }
        
        tasks[index] = { ...tasks[index], ...req.body, id: tasks[index].id, userId: req.userId };
        await writeJsonFile(TASKS_FILE, tasks);
        
        res.json(tasks[index]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 删除事务
app.delete('/api/tasks/:id', authMiddleware, async (req, res) => {
    try {
        let tasks = await readJsonFile(TASKS_FILE, []);
        tasks = tasks.filter(t => !(t.id === req.params.id && t.userId === req.userId));
        await writeJsonFile(TASKS_FILE, tasks);
        res.json({ message: '删除成功' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 获取所有提醒
app.get('/api/alarms', authMiddleware, async (req, res) => {
    try {
        const alarms = await readJsonFile(ALARMS_FILE, []);
        const userAlarms = alarms.filter(a => a.userId === req.userId);
        res.json(userAlarms);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 创建提醒
app.post('/api/alarms', authMiddleware, async (req, res) => {
    try {
        const { title, time, repeat, enabled } = req.body;
        const alarms = await readJsonFile(ALARMS_FILE, []);
        
        const newAlarm = {
            id: Date.now().toString(),
            userId: req.userId,
            title,
            time,
            repeat: repeat || 'once',
            enabled: enabled !== false,
            createdAt: new Date().toISOString()
        };
        
        alarms.push(newAlarm);
        await writeJsonFile(ALARMS_FILE, alarms);
        
        res.json(newAlarm);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 更新提醒
app.put('/api/alarms/:id', authMiddleware, async (req, res) => {
    try {
        const alarms = await readJsonFile(ALARMS_FILE, []);
        const index = alarms.findIndex(a => a.id === req.params.id && a.userId === req.userId);
        
        if (index === -1) {
            return res.status(404).json({ error: '提醒不存在' });
        }
        
        alarms[index] = { ...alarms[index], ...req.body, id: alarms[index].id, userId: req.userId };
        await writeJsonFile(ALARMS_FILE, alarms);
        
        res.json(alarms[index]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 删除提醒
app.delete('/api/alarms/:id', authMiddleware, async (req, res) => {
    try {
        let alarms = await readJsonFile(ALARMS_FILE, []);
        alarms = alarms.filter(a => !(a.id === req.params.id && a.userId === req.userId));
        await writeJsonFile(ALARMS_FILE, alarms);
        res.json({ message: '删除成功' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 初始化
async function init() {
    await ensureDataDir();
    
    // 创建默认用户
    const users = await readJsonFile(USERS_FILE, []);
    if (users.length === 0) {
        const hashedPassword = await bcrypt.hash('123456', 10);
        users.push({
            id: '1',
            username: 'admin',
            password: hashedPassword,
            createdAt: new Date().toISOString()
        });
        await writeJsonFile(USERS_FILE, users);
        console.log('默认用户已创建: admin / 123456');
    }
    
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`服务器运行在端口 ${PORT}`);
    });
}

init().catch(console.error);
