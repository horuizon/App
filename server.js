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

// 接口 1：员工打卡 API (已修复时区问题)
app.post('/api/clock', (req, res) => {
    const { name, type, location } = req.body; 
    const now = new Date();
    
    // 【核心修复 1】：生成完整时间字符串时，强制指定为北京时间，并使用 24 小时制
    const time = now.toLocaleString('zh-CN', { 
        timeZone: 'Asia/Shanghai', 
        hour12: false 
    }); 
    
    // 【核心修复 2】：提取年月时也必须指定北京时间，防止在半夜跨天时出现日期计算错误
    const year = now.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric' });
    const month = now.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit' });
    const yearMonth = `${year}-${month}`;
    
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

    if (name && name.trim() !== '') {
        filtered = filtered.filter(r => r.name.toLowerCase().includes(name.trim().toLowerCase()));
    }

    if (month && month.trim() !== '') {
        filtered = filtered.filter(r => r.yearMonth === month.trim());
    }

    filtered.sort((a, b) => b.timestamp - a.timestamp);
    res.json(filtered);
});

app.listen(port, () => {
    console.log(`服务器已成功启动！请在浏览器访问: http://localhost:${port}`);
});
