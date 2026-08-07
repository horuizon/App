// server.js
const express = require('express'); 
const app = express(); 
const port = process.env.PORT || 3000; 

// 可修改的管理员登录密码
const ADMIN_PASSWORD = "admin123";

app.use(express.json()); 
app.use(express.static('public')); 

// 内存数据库
let records = []; 

// 接口 1：员工打卡 API
app.post('/api/clock', (req, res) => {
    const { name, type, location } = req.body; 
    const now = new Date();
    
    // 生成标准的中文时间格式
    const time = now.toLocaleString('zh-CN'); 
    
    // 提取年和月 (格式如 "2026-08")，专门用于管理员按月份筛选
    const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const newRecord = { 
        id: Date.now(),
        name, 
        type, 
        time, 
        location, 
        yearMonth, 
        timestamp: now.getTime() 
    };
    
    records.push(newRecord); 
    res.json({ success: true, message: `${name} ${type}打卡成功！`, record: newRecord });
});

// 接口 2：前台获取今日所有打卡记录 API
app.get('/api/records', (req, res) => {
    res.json(records); 
});

// 接口 3：管理员登录验证 API
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        res.json({ success: true, token: 'admin-authenticated' });
    } else {
        res.status(401).json({ success: false, message: '管理员密码错误！' });
    }
});

// 接口 4：管理员筛选与查询历史记录 API
app.get('/api/admin/records', (req, res) => {
    const { name, month } = req.query; 
    let filtered = [...records];

    // 1. 按姓名筛选（不区分大小写，支持模糊搜索）
    if (name && name.trim() !== '') {
        filtered = filtered.filter(r => r.name.toLowerCase().includes(name.trim().toLowerCase()));
    }

    // 2. 按月份筛选 (如 "2026-08")
    if (month && month.trim() !== '') {
        filtered = filtered.filter(r => r.yearMonth === month.trim());
    }

    // 3. 按打卡时间倒序排列（最新的打卡记录放在最前面）
    filtered.sort((a, b) => b.timestamp - a.timestamp);

    res.json(filtered);
});

app.listen(port, () => {
    console.log(`服务器已成功启动！请在浏览器访问: http://localhost:${port}`);
});
