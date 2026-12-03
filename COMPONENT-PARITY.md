# Youlify Build 组件对照记录

对照源为本地 `Youlify Design System New_202611.fig` 中的组件、变量和引用的文字样式，以及后续提供的 SVG。表中的尺寸用 CSS px 表示。当前目录含 86 项，包括 5 项 Foundations、26 项 Atoms、17 项 Molecules、25 项 Components 和 13 项 Graphs。按预览覆盖划分为 5 项 Token Reference、52 项 Interactive Example 和 29 项 Static Specimen。[源节点记录](src/data/figma-sources.js)

Data Table Cell 的参考组件集是 [69:2099](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=69-2099)，组合后的主表与二级表见 [3230:5782](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=3230-5782)。两个详情页的 38 个示例使用原组件宽度。主表的复选框列宽 44px，独立表头复选框示例宽 86px，复选框保留可访问名称。

本地浏览器验证覆盖 58 项组件页的加载、38 个表格单元格的实测宽高、274 个图标裁切区的渲染，以及实际队列的排序、选择、展开、下拉菜单与批量操作。Tab、Chip、Page Header、Form List 和 Date Picker 检查了代表性尺寸与交互。Playground 的 Phone 预览验证了表格横向滚动和二级表展开。

Figma 记录可直接打开 [Typography](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=1-7)、[Product Icon](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=49-2590)、[Regular Dropdown](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=3537-2985)、[Regular Selected Menu Item](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=3298-4385)、[Filter Item](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=3508-1329) 和 [Status](https://www.figma.com/design/jZ0HJLMQ4sgrRr6wobo9Na/Youlify-Design-System-New?node-id=9313-14697)。

## Foundations

| 条目 | 当前实现和核对范围 | 待核对 |
| --- | --- | --- |
| Typography | 详情页分别预览 18 个 Heading、Label、Overline 样式。正文默认用 Label Medium Medium（14/20）。 | 样式在各业务场景中的使用。 |
| Colors | 沿用 Figma 桌面端已有的 Root tokens 色值。下拉选中项使用 Blue-100 `#E2EBFF`。 | 各组件 disabled、hover、pressed 的语义变量绑定。 |
| Icon | 顶部预览可搜索 2,276 个 SVG 图标，包括 274 个 Youlify 图标和旧版 Eftson 补入的 2,002 个图标。尺寸为 12×12 px（1 px 描边）和 16×16 px（1.5 px 描边）。 | 各图标在业务中的状态与用法。 |
| Spacing | 保留 0、2、4、8、12、16、24、32、40、48、56、64、72 规范。 | Figma 的 XL-LG、MD-SM 和 XS 在网站的断点映射。 |
| Corner Radius | Corner-4 已用于下拉、输入和 Alert，并在浏览器量取。 | 各组件的 2、4、8px 变体和文档框的独立圆角。 |

## Atoms

| 条目 | 当前实现和核对范围 | 待核对 |
| --- | --- | --- |
| Icon Symbol | 11 个变体共用 32×32 容器，内含 16px 原始图标或数字。Loading 的沙漏每秒转动 180°，随后停留一秒。Loading Popup 和 Playground 复用同一个 Atom。 | 各业务场景中的引用。 |
| Profile Image | 使用文件中的 24×24 图像，圆角 3px。 | 插画头像和无图像时的变体。 |
| Breadcrumbs Item | 有默认和当前项样式，使用现有 14/20 Elza。 | 选中、悬停、长标签截断。 |
| Button | Text Button 的大、中、小高度为 48、40、28px。详情页按 RCM 和 Onboarding and Patient 切换，并保留无图标、前置图标和后置图标示例。已在浏览器核对两组 Primary 的默认色和 Primary、Secondary 的悬停、按下与禁用状态。 | 各业务页面使用的按钮是否已接入其平台配色。 |
| Date Button | 18 × 20px，覆盖已选和未选的默认、悬停、按下六种状态。Date Picker 的日历日期复用此 Atom，数字下移 1px 以对齐视觉中心。已在浏览器核对状态、键盘移动和范围选择。 | 其余真实业务页面的日期选择场景。 |
| Checkbox | 三种标签字号共用 20×20 控件和 12px 间距。勾选和半选使用原始 Checkmark 和 Minus。队列和表格共用。 | With 系列的说明图标和键盘环样式。 |
| Dropdown Menu Item | Regular 36px，8px 内边距、12px 间距、4px 圆角、16px Checkmark。菜单内的 Compact 行高 32px。 | 64px、56px、40px 行，以及带收藏、标签和状态的分支。 |
| Divider | 已有 Primary、Secondary、Tertiary、Blue 1px 色阶。 | 产品中的内边距、交叉边和对比度。 |
| Input Elements | 文本输入使用共享 Input。 | Prefix、Suffix、Clear、单位和校验图标容器。 |
| Chips | 圆角轮廓，高 46、44、40px。提供默认和橙色样式、选中、禁用与 16px 原始图标。 | 全量变体的图标显示、文案与使用场景。 |
| Navigation Section Label | 已有文字示例。 | 标题样式、内边距、导航容器对齐。 |
| Navigation Option | Primary 和 Secondary 各显示六种状态。 | 各产品页面的接入。 |
| Quick Info Header | 标题和共享 Information 图标。 | 标题、说明和触发器的间距以及字号。 |
| Status | 12 个变体使用原始图标、24×24 图标槽、Elza 14/20 与 8px 间距。理赔状态复用同组件。 | 各业务状态名称、图形与颜色的对应关系。 |
| Underline Tabs Item | 36px 高，Label Medium Semibold。图标可选，示例使用 16px 图标。With Icon 与 No Icon 均展示默认和选中，选中时显示 2px 下划线。 | — |
| Button Tab Item | 48 × 32px 图标按钮，包含默认、选中、禁用、选中且禁用四个状态。 | — |
| Table Header Cell | 16 个表头变体，包括排序、两种比较色和复选框。表头高 52px，分隔线 1×20px。 | 内容极长、缩窄和高对比模式的视觉细节。 |
| Table Content Cell | 22 个内容变体，包括展开底色、未读左条 4px，以及输入、按钮、状态、标签、进度和开关。内容高 60px，横向内边距通常为 12px。 | 内容极长、缩窄和高对比模式的视觉细节。 |
| Category Tag | 按 SVG 展示标准 40px 和小号 24px 的配色，保留 SVG 中深灰小号的 32px 变体。Composition 使用小号 Category Tag。 | — |
| Input Tag | 24px 高、2px 圆角、Label Medium Medium。展示默认、悬停、按下和禁用，以及有无 Clear 图标。 | — |
| Steps | 有顺序与当前步骤语义。 | 编号容器、连线、状态和纵向布局。 |
| Radio Selection Item | 控件区域 24px，指示圆直径 20px，标签间隔 12px。选中使用品牌蓝，选中且禁用使用 Gray-500，两者的白色圆心均为 6px。 | 焦点样式。 |
| Shadow | Regular 下拉引用 Figma Shadow/Small，现用 0 4px 10px 和 10% `#11265F`。 | 卡片、弹窗、浮层各自使用的阴影。 |

## Molecules

| 条目 | 当前实现和核对范围 | 待核对 |
| --- | --- | --- |
| Alert | 顶部展示 Success，变体区覆盖 Info、Success、Warning、Error，使用对应状态底色。Success 和 Error 的最小高度 44px，文字与 32px 白底图标间隔 10px。 | 更长文案、定位和业务场景。 |
| Breadcrumbs | 使用已有 Item 和 Slash 样式。 | 12px 项间距的真实页面调用、截断和层级展开。 |
| Card | Information Card 使用 24px 内边距和 24px 分组间距，共用 Display Form Text。 | 其余卡片变体、列布局和头尾槽位。 |
| Chip | 复用 Chips，包含默认和橙色版本，支持切换选中态。当前目录节点对应空白 Chip tktk 页。 | 产品需要的其他组合。 |
| Display Form Text | 只读字段的标签 14/20、值 16/22，间距 8px。 | 其余尺寸、横向布局、空值和说明。 |
| Input | Regular 高 40px、4px 圆角、Elza 14/20、Gray-100 边框，焦点为深蓝边框加 3px 浅蓝环。 | Segmented、Multi Tag、Message Box 等组合变体。 |
| Filter Item | 共用 40px Single Field。图标 16px、间距 8px、内边距 12px。菜单打开为 Blue-200，已填值为 Blue-100 并带 Clear。 | 200px 双字段和错误样例。 |
| Slider | 原生范围控件和数值反馈。 | 轨道、游标、高度、范围和焦点样式。 |
| Warning Banner | 独立布局，最小高度 52px、16px 内边距与图标间距、32px 内容与操作间距。 | 其他类型、动作组合和多行换行。 |
| Text Paragraph | 正文样例复用 Label Medium Medium（14/20）。 | 长文案的换行与段间距。 |
| Footer | 产品样例使用 40px 边距、12/16 联系文案和 10/12 版权文字。 | 窄宽度下的产品排版。 |
| Toggle | 98×40 轨道和 32×32 游标；开启用 Blue-200。共享原生开关语义。 | 禁用、加载和带外部标签的业务状态。 |
| Tooltips | Gray-800、16px 内边距、4px 圆角和 10×6px 指针。悬停和聚焦可见。 | 其余方向变体和边缘避让。 |
| Progress Indicator | 直径 180px 和 64px 的环形示例，表格共用 117×6px 线形进度条。 | 精确弧端、动态阶段、百分比和颜色组合。 |
| Radio Selection | 已共用 Radio，提供选项组。 | 字体、行高、行容器和说明文字。 |
| Form List Row & Section | 分组标题 18/24、分组和多字段间距 16px。普通多字段宽 220px，单字段可展至 692px。 | 带附加操作的行、提示、必填和错误的组合。 |
| Navigation Profile | 有缩写 Avatar 和可展开内容。 | Figma Profile 排版、展开菜单和账号状态。 |

## Components

| 条目 | 当前实现和核对范围 | 待核对 |
| --- | --- | --- |
| Conversation Text Blurb | 用户文本右对齐，最大宽度 600px，长文本自动换行。Ask AI Conversation 和 Playground 共用该组件。 | 对话标题编辑、历史记录面板和图表侧栏在 Pattern 中有使用说明。 |
| Date Picker | 自绘日期、月份、年份和双月范围日历，用 240px 单面板、402px 双面板和原始 Youlify 箭头。日历日期复用 Date Button，Composition 链接到该 Atom。已核对选择终点后，中间日期保留范围标记。 | 不同屏幕宽度下的范围视觉、日历打开与关闭、日期字段输入校验。 |
| Page Header | 详情页包含 Landing、Section Detail（有和无 Tabs）、Claim Detail（Simple 和 Complex）及 Patient Detail。已在浏览器核对 6 个版式和各自的 Measurements，并验证 Claim 的 Watchlist、Approve 及 Patient Tabs 交互。原型标题复用 Landing 组件。 | Figma 参考宽度为 1865 px，较窄的组件页预览会换行。各业务页面的接入待核对。 |
| Dropdown Menu | Regular 8px 内边距、4px 行间距、4px 圆角与 32px 紧凑菜单行。目录、移动菜单、编辑器和理赔筛选共用。 | Star + Favorite、Checkbox、Tags、Status 等其余菜单变体。 |
| Log In | 浏览器本地验证示例。 | Figma 登录页的网格、品牌、输入状态和按钮组合。 |
| Filter Bar & Dropdown Menu | 队列和目录已接共享下拉。 | Filter Bar 的横向排序、更多筛选、溢出和多选模式。 |
| Form List | 32px 内边距、48px 区块间距。展示 Locked、Editing、View Only，模拟编辑与保存。原型表单复用编辑布局。 | 完整验证、锁定异常和各业务字段组合。 |
| Message | 顶部展示单条消息，变体区展示发送和接收两种气泡，圆角为 8px。 | Figma 发送者、时间、状态、气泡宽度与附件。 |
| Navigation | RCM 和 Internal Tool 各有展开与折叠样例，复用 Navigation Option、Navigation Section Label 和 Profile Image。 | 各产品页面的接入。 |
| Pagination | 40px 排布，每页选择器 70px、页码输入 60px，支持页数、跳页和前后翻页。 | 完整页码范围与边界反馈。 |
| Popup Window | Warning 样式宽 600px、圆角 4px、内边距与区块间距 32px，和批量理赔操作共用。 | 其余弹窗的变体、业务字段和内容自适应。 |
| Quick Info | 当前用可展开文本示例。 | Figma Claims 和 ServiceClaimNotes 的浮层、字段组和焦点。 |
| Underline Tab | 标签项之间间隔 24px。支持点击和键盘切换内容面板。 | — |
| Button Tab | 双项示例为 108 × 40px，内边距和项间距均为 4px，仅用于同一数据的两种可视化。整组禁用时保留当前选中样式。 | — |
| Data Table | 理赔队列复用 Table Header Cell 和 Table Content Cell。表头 52px、内容行 60px、复选框列 44px。支持排序、筛选、行选择、批量操作和逐行展开服务明细。 | — |
| Secondary Table | 展开行内的明细表，复用表头与内容单元格。 | Figma 11 列二级表的完整内容、动作与窄屏视觉。 |
| Upload File Window | 支持选择或拖放本地文件，校验格式和大小，并在通过校验后启用 Attach File。 | 实际上传服务及业务接入。 |
| Upload File | 展示 Attached、Uploading、Complete、Failed 和 Disabled，支持样本文件下载及移除。 | 状态与实际上传服务的联动。 |
| Progress | 有完成比例样例。 | Figma Progress Bar 和 Popup Window 的组合及异常状态。 |

## Graphs

图表示例使用合成数据。Procedure Price 提供带 CMS 基准线的柱状图参考，Provider Payment 提供横向条形图参考，Payer Mix 提供饼图参考。Command Center 的 Claim Review 和 Denial Management 提供堆叠柱、分组柱、折线叠加和半圆图参考。Denial Analysis 提供热力图参考。折线图和点图各有独立的示例页。

| 条目 | 当前实现和核对范围 | 待核对 |
| --- | --- | --- |
| Data Visualization Axis | 当前图表按样本值绘制。 | Figma 的刻度、线宽、网格、单位和范围设定。 |

## 响应式验收

本地 Figma 提取记录显示，Spacing-24 在 XL-LG、MD-SM 和 XS 下都是 24px。Spacing-48 对应 48px、32px 和 24px。网站详情页的区块间距固定使用 Spacing-48（48px），符合详情页目前的统一间距要求。

网站目录在 1070px 及以下使用双列，在 550px 及以下使用单列。侧栏和桌面导航在 780px 及以下收起。Text Button 的平台配色和 Date Button 的交互状态已在浏览器核对。下一轮实测这些断点两侧的布局，以及窄屏下的 Date Picker 和侧栏搜索入口。

Figma 中另有 Logos、Grids、Overlay、Data Grid 和 Data Grid Cell 页面，留作后续对照。
