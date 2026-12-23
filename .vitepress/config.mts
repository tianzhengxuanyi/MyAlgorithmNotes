import { defineConfig } from "vitepress";
import fs from "fs";
import path from "path";

const srcDir = "./";
const absoluteSrcDir = path.resolve(srcDir);

/** 从文件名/目录名提取开头序号，没有序号则排到最后 */
function getLeadingNumber(name: string): number {
    const match = name.match(/^(\d+)/);
    return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

/** 按文件名开头的数字排序：1、2、10，而不是 1、10、2 */
function compareByLeadingNumber(a: string, b: string): number {
    const diff = getLeadingNumber(a) - getLeadingNumber(b);
    if (diff !== 0) return diff;
    return a.localeCompare(b, "zh");
}

/**
 * 生成sidebar路由配置
 * @param basePath 基础路径
 * @param targetPath 目标路径（相对于basePath）
 * @returns sidebar配置数组
 */
function generateSidebarRoutes(basePath: string, targetPath: string, excludeFiles: string[] = []): any[] {
    const fullPath = path.join(basePath, targetPath);
    const items: any[] = [];

    // 如果目录不存在，返回空数组
    if (!fs.existsSync(fullPath)) {
        return items;
    }

    // 读取目录内容
    const entries = fs.readdirSync(fullPath, { withFileTypes: true });

    // 先处理目录，再处理文件；各自按文件名开头序号数值排序
    const directories = entries
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => compareByLeadingNumber(a.name, b.name));
    const files = entries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
        .sort((a, b) => compareByLeadingNumber(a.name, b.name));

    // 处理目录（递归）
    for (const dir of directories) {
        if (excludeFiles.includes(dir.name)) continue; // 跳过排除的目录
        const dirPath = path.join(targetPath, dir.name);
        const childItems = generateSidebarRoutes(basePath, dirPath, excludeFiles);

        if (childItems.length > 0) {
            items.push({
                text: dir.name.replace(/^\d+\s*/, ""), // 移除开头的数字和空格
                collapsed: true,
                items: childItems,
            });
        }
    }

    // 处理md文件
    for (const file of files) {
        if (file.name === "index.md") continue; // 跳过index.md文件
        if (excludeFiles.includes(file.name)) continue; // 跳过排除的文件

        const fileName = file.name.replace(/\.md$/, "");
        // 修正link路径：从basePath开始计算相对路径
        // const relativePath = path.join(basePath, targetPath, file.name);
        const relativePath = path.relative(
            absoluteSrcDir,
            path.join(basePath, targetPath, file.name),
        );
        const linkPath = `/${relativePath.replace(/\\/g, "/")}`;

        items.push({
            text: fileName, // 移除开头的数字和点号
            link: linkPath,
        });
    }

    return items;
}

// 生成算法目录的sidebar配置
const algorithmSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "algorithm/category"),
    ".",
);

const dailySidebar = generateSidebarRoutes(
    path.join(process.cwd(), "algorithm/每日提交"),
    ".",
);

const templateSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "algorithm/模板"),
    ".",
);

const architectureSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "architecture"),
    ".",
);

const designPatternsSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "design-patterns"),
    ".",
);

// 生成项目目录的sidebar配置
const projectSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "project"),
    ".",
);

// 生成面试目录的sidebar配置（排除resume.md）
const interviewSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "interview"),
    ".",
    ["resume.md", "resume"]
);

// 生成面试目录的sidebar配置（排除resume.md）
const agentSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "agent"),
    "."
);

// 生成面试目录的sidebar配置（排除resume.md）
const vueSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "vue"),
    ".",
    ["vue设计与实现.md"]
);

// 生成面试目录的sidebar配置（排除resume.md）
const pythonSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "python"),
    ".",
);

const backendSidebar = generateSidebarRoutes(
    path.join(process.cwd(), "backend"),
    ".",
);

// https://vitepress.dev/reference/site-config
export default defineConfig({
    base: "/MyAlgorithmNotes/",
    title: "My Notes",
    description: "My Notes",
    srcDir,
    ignoreDeadLinks: true,
    // 核心：MD 解析配置
    markdown: {
        // 忽略无效的内部链接（相对路径/锚点不存在）
        // 进阶模式：精细控制（比如只忽略锚点错误，不忽略文件不存在）
        // ignoreDeadLinks: {
        //   text: true,    // 忽略文本链接错误
        //   image: false,  // 不忽略图片链接错误（仍报错）
        //   link: false,   // 不忽略文件链接错误（仍报错）
        //   anchor: true   // 忽略锚点错误（如 #不存在的标题）
        // }
    },
    themeConfig: {
        // https://vitepress.dev/reference/default-theme-config
        nav: [
            { text: "Home", link: "/" },
            { text: "算法", link: "/algorithm/" },
            { text: "前端架构", link: "/architecture/" },
            { text: "设计模式", link: "/design-patterns/" },
            { text: "项目", link: "/project/" },
            { text: "面试", link: "/interview/" },
            { text: "智能体", link: "/agent/" },
            { text: "Vue", link: "/vue/" },
            { text: "Python", link: "/python/" },
            { text: "后端", link: "/backend/" },
        ],

        sidebar: {
            "/algorithm/": [
                {
                    text: "算法",
                    link: "/algorithm/index.md",
                    items: [
                        // { text: "Markdown Examples", link: "/markdown-examples" },
                        // { text: "题单", link: "/algorithm/index.md" },
                        {
                            text: "分类",
                            collapsed: true,
                            items: algorithmSidebar,
                        },
                        {
                            text: "每日提交",
                            collapsed: true,
                            items: dailySidebar,
                        },
                        {
                            text: "模板",
                            collapsed: true,
                            items: templateSidebar,
                        },
                    ],
                }
            ],
            "/architecture/": [
                {
                    text: "架构",
                    link: "/architecture/index.md",
                    items: architectureSidebar
                }
            ],
            "/design-patterns/": [
                {
                    text: "设计模式",
                    link: "/design-patterns/index.md",
                    items: designPatternsSidebar
                }
            ],
            "/project/": [
                {
                    text: "项目",
                    link: "/project/",
                    items: projectSidebar
                }
            ],
            "/interview/": [
                {
                    text: "面试",
                    link: "/interview/index.md",
                    items: interviewSidebar
                }
            ],
            "/agent/": [
                {
                    text: "智能体",
                    link: "/agent/index.md",
                    items: agentSidebar
                }
            ],
            "/vue/": [
                {
                    text: "Vue",
                    link: "/vue/index.md",
                    items: vueSidebar
                }
            ],
            "/python/": [
                {
                    text: "Python",
                    link: "/python/index.md",
                    items: pythonSidebar
                }
            ],
            "/backend/": [
                {
                    text: "后端",
                    link: "/backend/index.md",
                    items: backendSidebar
                }
            ],
        },

        socialLinks: [
            { icon: "github", link: "https://github.com/vuejs/vitepress" },
        ],
    },
});