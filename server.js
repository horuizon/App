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

// 接口 1：员工打卡 API (包含上下班时间规则校验)
app.post('/api/clock', (req, res) => {
    const { name, type, location } = req.body; 
    const now = new Date();
    
    const time = now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }); 
    const yearMonth = `${now.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric' })}-${now.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit' })}`;
    
    // 获取当前北京时间的小时(0-23)和分钟(0-59)
    const hour = parseInt(now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour: 'numeric', hour12: false }));
    const minute = parseInt(now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', minute: 'numeric' }));

    // --- 核心业务逻辑：计算考勤状态 ---
    let status = '正常';
    if (type === '上班') {
        // 超过 9:00 (即小时>9，或者 9点且分钟>0) 算迟到
        if (hour > 9 || (hour === 9 && minute > 0)) {
            status = '迟到';
        }
    } else if (type === '下班') {
        // 早于 18:00 (即小时<18) 算早退
        if (hour < 18) {
            status = '早退';
        }
    }

    const newRecord = { 
        id: Date.now(),
        name, 
        type, 
        time, 
        location, 
        status, // 将计算好的状态存入记录中
        yearMonth, 
        timestamp: now.getTime() 
    };
    
    records.push(newRecord); 
    
    // 将状态也随提示信息返回给前端
    res.json({ success: true, message: `${name} ${type}打卡成功！(状态: ${status})`, record: newRecord });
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
