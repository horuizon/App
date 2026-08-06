// server.js
// 1. 引入需要的模块
const express = require('express'); // 引入我们刚才安装的 Express 框架
const app = express(); // 创建一个 Express 应用实例，相当于创建了一个服务器
const port = process.env.PORT || 3000; // 设置服务器运行的端口号，你可以把端口想象成服务器的“门牌号”
// 2. 配置中间件 (Middleware)
// 中间件是请求在到达最终处理逻辑前，必须要经过的“安检”步骤
app.use(express.json()); // 允许服务器理解并解析前端发来的 JSON 格式数据
app.use(express.static('public')); // 告诉服务器：请把 'public' 文件夹作为静态网页的存放地（我们下一步会建这个文件夹）

// 3. 数据存储 (临时数据库)
// 为了保持简单，我们先用一个数组把数据存在电脑内存里。
// 注意：如果服务器重启，这些记录会消失。跑通后，我会教你换成真实的数据库。
let records = []; 

// 4. 编写 API 接口 (处理前端请求)
// 接口 A：当前端网页请求获取记录时，把所有打卡数据发给它
app.get('/api/records', (req, res) => {
    res.json(records); // 把 records 数组转换成 JSON 格式发回给前端网页
});

// 接口 B：当前端有人点击打卡时，接收数据并记录下来
app.post('/api/clock', (req, res) => {
    // 从前端发送过来的请求体 (req.body) 中，提取出员工名字 (name) 和打卡类型 (type)
    const { name, type } = req.body; 
    
    // 获取当前的系统时间，并转换为中国的本地时间格式
    const time = new Date().toLocaleString('zh-CN'); 
    
    // 把这三个信息打包成一条新记录
    const newRecord = { name, type, time };
    
    // 把新记录塞进我们的 records 数组里保存
    records.push(newRecord); 
    
    // 告诉前端网页：打卡成功了！
    res.json({ success: true, message: `${name} ${type}打卡成功！`, record: newRecord });
});

// 5. 启动服务器
// 让服务器开始监听 3000 端口，等待接收请求
app.listen(port, () => {
    console.log(`服务器已成功启动！请在浏览器访问: http://localhost:${port}`);
});