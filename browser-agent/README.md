# ECHO · 单页谜题 Agent

一个完全跑在浏览器里的迷你 AI agent：没有后端、没有 API key，模型推理和浏览器操作都在当前标签页完成。

- 线上：https://wonanut.github.io/browser-agent/
- 页面本身是一个单文件 `index.html`；谜题网站通过 iframe `srcdoc` 内联生成。

## 玩法（三步）

沙盒是一个单页的「回声保险箱」：

1. 点击三张卡片里的按钮，分别揭示一位随机数字；
2. 按卡片顺序记住：画框 → 红皮书 → 望远镜；
3. 把三位数字输入保险箱，点「开锁」。

每次重置都会生成新的三位密码，所以不能背固定脚本。没有隐藏页面，也不需要猜；所有信息都在这一页上。

## 它有多小

整个 agent 只有：

1. 一个 while 循环；
2. 5 个工具：`read_page`、`click`、`type`、`scroll`、`done`；
3. 一段 JSON-only 的系统提示词；
4. 一个同源 iframe 谜题。

没有文件系统、shell、MCP、子 agent、长期记忆或向量库。它只被允许操作浏览器沙盒。

## 工具协议

```json
{"tool":"read_page","args":{}}
{"tool":"click","args":{"id":"e1"}}
{"tool":"type","args":{"id":"e4","text":"309"}}
{"tool":"scroll","args":{"dy":300}}
{"tool":"done","args":{"answer":"..."}}
```

每次 `read_page` 会重新给可见可交互元素编号；`click` / `type` 只接受最新 observation 里的 id。

## 本地模型

通过 [WebLLM](https://github.com/mlc-ai/web-llm) 在 WebGPU 上推理，首次加载会下载权重并缓存到浏览器。

页面提供三档：

- **极速**：SmolLM2 135M，下载最小；
- **平衡**：Qwen2.5 0.5B，规划能力更好；
- **质量**：Llama 3.2 1B，JSON 动作更稳。

默认勾选 **hf-mirror** 国内镜像；如果镜像不通，取消勾选后重试直连。首次下载可能需要几分钟，页面会显示已用时间并继续等待；也可以直接点「演示大脑」零下载体验。

## 设计边界

- 这是教学/演示用 agent，不是生产级浏览器自动化；
- 模型可能输出无效 JSON 或错误 id，因此有解析失败日志和最大步数；
- 沙盒是同源 iframe，不能操作真实站点；
- 没有处理登录、支付、隐私或权限的机制。
