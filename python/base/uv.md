以下是根据菜鸟教程《uv 入门教程》整理的笔记，按功能模块组织，保留了核心命令和关键要点。

---

# uv 入门笔记

## 一、uv 是什么

uv 是由 Astral 公司用 Rust 编写的 Python 包管理器与环境管理器，目标是提供比现有工具快 **10–100 倍**的性能，同时保持简单直观的用户体验。它可以**一站式替代** pip、virtualenv、pip-tools、pyenv 等工具。

**核心优势：**

- **速度极快**：Rust 编写，安装依赖速度远超 pip。
- **功能集成**：依赖解析、包安装、环境管理、Python 版本管理于一体。
- **确定性构建**：通过 `uv.lock` 锁定版本，确保不同环境安装完全相同的依赖。
- **兼容现有工具**：可直接处理 `requirements.txt` 和 `pyproject.toml`，无缝替代 pip。

---

## 二、安装

| 平台 | 方式 |
|---|---|
| macOS | `brew install uv` 或 `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| Linux | `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| Windows | `winget install uv` 或 PowerShell：`irm https://astral.sh/uv/install.ps1 \| iex` |

验证：`uv --version`

---

## 三、管理 Python 版本

uv 内置 Python 版本管理，**不再需要 pyenv**。

```bash
uv python list                # 查看可用版本
uv python install 3.12        # 安装最新 3.12
uv python install 3.11.6      # 安装指定版本
uv python install pypy3.10    # 安装 PyPy
uv python default 3.12        # 设置全局默认版本
uv python pin 3.12            # 为当前项目固定版本（生成 .python-version）
```

---

## 四、虚拟环境管理

```bash
uv venv                       # 在当前目录创建 .venv（使用默认 Python）
uv venv --python 3.12         # 用指定 Python 版本创建

source .venv/bin/activate      # macOS / Linux 激活
.venv\Scripts\activate         # Windows PowerShell 激活
deactivate                     # 退出
```

**要点**：日常开发可跳过手动激活，直接用 `uv run` 运行脚本。

---

## 五、pip 兼容模式

uv 提供与 pip **完全兼容**的命令，可直接替换现有 pip 工作流：

```bash
uv pip install requests
uv pip install requests==2.31.0
uv pip install -r requirements.txt
uv pip install --upgrade requests
uv pip uninstall requests
uv pip list
uv pip freeze > requirements.txt
```

---

## 六、项目管理（推荐方式）

以 `pyproject.toml` 为中心，**比 pip 模式更推荐**，适合团队协作和多环境部署。

### 初始化项目

```bash
uv init my_project
cd my_project
```

生成结构：
```
my_project/
├── pyproject.toml      # 项目配置和依赖声明
├── .python-version     # 固定 Python 版本
├── README.md
└── main.py
```

### 添加 / 移除依赖

```bash
uv add requests
uv add "requests>=2.31.0"
uv add --dev pytest ruff      # 开发依赖
uv remove requests
```

`uv add` / `uv remove` 会自动更新 `pyproject.toml` 和 `uv.lock`。

### 同步依赖

```bash
uv sync
```

作用类似于 `pip install -r requirements.txt`，但会同时依据 `pyproject.toml` 和 `uv.lock`，**确保环境与其他开发者完全一致**。

国内镜像配置（写入 `pyproject.toml`）：
```toml
[tool.uv]
index-url = "https://pypi.tuna.tsinghua.edu.cn/simple"
```

### 锁文件

```bash
uv lock
```

解析依赖并生成/更新 `uv.lock`。**`uv.lock` 应提交到版本库**，以保证团队所有成员依赖版本完全一致。

---

## 七、`uv run`：无需手动激活环境

```bash
uv run main.py
uv run pytest
uv run python -c "import requests; print(requests.__version__)"
```

**优势**：不会误用 Python 版本，也不会因忘记激活环境而找不到包，特别适合 CI/CD 和脚本自动化。

---

## 八、迁移到 uv

| 原工具 | 迁移方式 |
|---|---|
| pip + virtualenv | `uv venv` → 激活 → `uv pip install -r requirements.txt` |
| pip-tools | `uv pip compile requirements.in -o requirements.txt` 替代 `pip-compile`；`uv pip sync requirements.txt` 替代 `pip-sync` |
| Poetry / PDM | 直接对现有 `pyproject.toml` 执行 `uv sync` |

---

## 九、速查表

| 场景 | 命令 |
|---|---|
| 安装 uv（macOS） | `brew install uv` |
| 查看可用 Python | `uv python list` |
| 固定项目 Python | `uv python pin 3.12` |
| 创建虚拟环境 | `uv venv` |
| pip 兼容安装 | `uv pip install <pkg>` |
| 初始化项目 | `uv init <name>` |
| 添加依赖 | `uv add <pkg>` / `uv add --dev <pkg>` |
| 同步全部依赖 | `uv sync` |
| 生成/更新锁文件 | `uv lock` |
| 不激活环境直接运行 | `uv run <script.py>` |

---

## 十、换源

# mirr 使用笔记（极简版）

## 安装

```bash
uv tool install mirr
# 或
pip install mirr

mirr --version
```

## 三步换源

```bash
# 1. 测速，看哪个源最快
mirr uv test

# 2. 切换到选定的源
mirr uv use tsinghua

# 3. 确认当前源
mirr uv current
```

> 不带 `uv` 前缀时，默认操作对象就是 uv：`mirr test`、`mirr use tsinghua`、`mirr current` 等价。

## 常用源名称

```bash
mirr uv use tsinghua   # 清华，首选
mirr uv use aliyun     # 阿里云
mirr uv use tencent    # 腾讯云
mirr uv use huawei     # 华为云
mirr uv use ustc       # 中科大
mirr uv use pypi       # 切回官方 PyPI
```

## 项目级切换

```bash
mirr uv use tsinghua --local
```

只修改当前项目/当前环境的配置，不污染全局。

## 必要注意

- 项目内 `uv.toml` / `pyproject.toml` 若写死索引，会覆盖 mirr 的用户级配置；需用 `--local` 或在项目配置中调整。
- 切换后新开终端或确认无旧环境变量残留。