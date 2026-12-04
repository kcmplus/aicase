# 接手后台：源码版提示词（POPOMO 管理后台）

本文把「AI+浏览器自动化摸排」方案改写为「读源码摸排」。
原则：**源码是主证据，页面只做抽查**；先出清单，再出差异，最后才沉淀知识。

## 0. 通用约定（每个提示词都带上）

```text
【项目】POPOMO 管理后台。仓库根目录：<仓库路径>
【前端后台】frontend/admin/src（Vue 3 + Element Plus）
【后端】backend/config（路由）、backend/management_api（模型、接口、权限）
【输出目录】docs/takeover/

【只读边界】
1. 只读代码，不修改源码，不运行迁移、种子、测试，不启动服务，不打开浏览器（除非任务明确要求）。
2. 不读取 .env、backend/.local-admin.txt、backend/.test-server-admin.txt 等密钥类文件；发现密钥只记录「存在配置项」，不抄录具体值。
3. 不把 test_*.py、seed/、migrations/ 里的示例数据当作业务规则；只可作为「线索」并标注。
4. 没读到的写「未读取」，源码里没出现的写「源码未见」，不要写成「不存在」。
5. 不猜业务含义；说不清的进「待确认」。

【证据状态，只用这四个】
- 源码声明：在 resources.js / .vue / urls.py 中直接写出
- 模型确认：在 models.py / serializers.py 中有对应定义
- 页面抽查：已在后台页面实际核对（默认不做）
- 待确认：材料不足或说法冲突

【每条结论必须带来源】格式：文件路径:行号（或 文件路径 + 资源key / 路由path / 类名）。
```

---

## 提示词 1：菜单与资源地图（替代原「页面清单」）

```text
请读取源码，生成后台的「菜单与资源地图」。
本阶段只出地图，不整理字段，不分析业务规则，不打开浏览器。

## 输入（按此顺序读，只读这些）
- frontend/admin/src/resources.js           资源清单：key、title、model、hidden、superuserOnly、viewPermissions、noCreate/noEdit/noDelete
- frontend/admin/src/router.js              路由、嵌套子路由、redirect、beforeEach 守卫
- frontend/admin/src/settings-navigation.js 设置中心菜单与分组
- frontend/admin/src/App.vue                侧栏/顶部导航的实际渲染逻辑，确认哪些资源真的出现在菜单里
- SettingsCenter.vue、AICenter.vue、WorkspaceTabs.vue  只看 Tab / 子导航的组织方式

## 整理规则
1. 「菜单项」= 在 App.vue / settings-navigation.js 中实际渲染为导航入口的资源；hidden:true 的资源不算菜单项，但保留并标「隐藏资源」。
2. 「页面」= router.js 中有 component 的路由；同一 component 被多个资源复用（如 ResourcePage）时，写明 props.resource，各算一条页面。
3. 「历史入口」= router.js 中只有 redirect 的路由；单独成一节，写明跳转目标，不计入页面总数。
4. 通用路由由 Object.keys(resources).filter(...).map(...) 动态生成，要把 filter 条件展开，逐个列出最终生成的路径，不要只写「动态生成」。
5. 嵌套路由写完整路径（如 /settings/payments/airwallex），并注明父级。
6. 每个页面标注权限要求（superuserOnly / viewPermissions / 无）和 router.beforeEach 中对它生效的守卫规则。
7. 页面类型：看板 dashboard / 列表 list（ResourcePage）/ 配置 settings / 自定义工作台 workspace / 登录 login；判断不了写 unknown。

## 输出（先写 JSON，Markdown 由 JSON 生成，不要分别手写）
docs/takeover/01-菜单与资源地图.json
docs/takeover/01-菜单与资源地图.md

JSON 结构：
{
  "source": { "files": [], "readAt": "", "commit": "<如能取到>" },
  "menu": [{ "name": "", "group": "", "path": "", "resourceKey": "", "hidden": false, "evidence": "源码声明", "sourceRef": "" }],
  "pages": [{
    "id": "P-xxx-001", "name": "", "path": "", "parentPath": "",
    "component": "", "resourceKey": "", "type": "list",
    "access": { "superuserOnly": false, "viewPermissions": [] },
    "evidence": "源码声明", "sourceRef": ""
  }],
  "legacyRedirects": [{ "from": "", "to": "", "sourceRef": "" }],
  "customVsGeneric": { "generic": [], "custom": [] },
  "coverage": { "menuTotal": 0, "pageTotal": 0, "redirectTotal": 0, "hiddenResources": [], "unmatched": [] }
}

Markdown 结构：采集范围 → 模块总览 → 菜单结构 → 页面清单 → 历史入口 → 通用页 vs 手写页 → 摘要。

## 交付前检查
1. 页面总数是否不含 redirect？
2. 每个页面是否都能追溯到 router.js 或 resources.js 的具体位置？
3. resources.js 有、router.js 没有路由的资源（以及反过来）是否列入 coverage.unmatched？
4. 是否没有采集字段或业务结论？
完成后停止。
```

---

## 提示词 2A：通用资源页字段采集（由 resources.js 驱动，不逐页点开）

```text
请读取 docs/takeover/01-菜单与资源地图.json 和 frontend/admin/src/resources.js，
为所有由 ResourcePage.vue 渲染的通用资源生成字段与操作记录。
本阶段不打开浏览器，不分析业务，不补写源码里没有的说明。

## 输入
目标资源：<例如：brands、phone-models、graphics、designs、plans、orders、users、roles、audit-logs；或「全部」>
额外读取：frontend/admin/src/ResourcePage.vue（只为确认 columns/fields/noCreate/noEdit/noDelete/empty/access 在页面上如何生效）

## 采集内容（每个资源一份）
1. 基本信息：resourceKey、title、subtitle、model（含 app，默认 management_api）、对应权限码（view/add/change/delete_<model>）。
2. 列表列：columns 的 [key, 标题]，保持原名与顺序。
3. 表单字段：fields 的 key、label、type、required、immutable、default、options（select 选项；source 指向其他资源时写来源资源）、maxlength/rows/precision/min、help 全文原样抄录。
4. 页面操作：noCreate / noEdit / noDelete 的取值 → 是否有新增/编辑/删除，并在 ResourcePage.vue 中确认其生效位置；特殊操作（如订单退款、人工核验、同步库存）只记名称与来源，不推业务含义。
5. 展示映射：displayLabels / actionLabels 中与该资源相关的枚举（如订单的 pending/paid/printing/completed/cancelled），原样记录键值对。
6. 访问控制：superuserOnly、access:true、viewPermissions。

## 规则
- ...base 要展开成 code/name/sort_order/active 四个字段，不要只写「含 base」。
- help、placeholder 等说明文字是重要的规则线索，必须原样保留（例如 plans.price 的免付测试说明）。
- 同名字段在不同资源中表现不同（如 ai-styles 把 name 的标签改为「风格名称（英文）」），并列保留。

## 输出
docs/takeover/02-资源字段/<resourceKey>.md
docs/takeover/02-资源字段/采集索引.md

单资源模板：
# <title>（<resourceKey>）
- 数据模型：
- 权限码：
- 来源：resources.js:<行号>
## 列表列
| 顺序 | 列key | 列标题 | 来源 |
## 表单字段
| 字段key | 标签 | 类型 | 必填 | 不可改 | 默认值 | 选项/来源资源 | 限制 | 说明(help) | 证据状态 |
## 操作能力
| 能力 | 取值 | 来源 | 备注 |
## 相关枚举/展示映射
| 键 | 展示名 | 来源 |
## 待确认问题

索引模板：资源key | 标题 | 字段数 | 列数 | 操作限制 | 文件 | 问题

## 交付前检查
1. 字段与列是否与 resources.js 逐项一致，没有增删？
2. 是否保留了 help 原文？
3. 隐藏资源（hidden:true）是否也有记录并标注？
完成后停止。
```

---

## 提示词 2B：手写页面采集（读 .vue 源码）

```text
请读取指定的手写页面 .vue 源码，整理页面内容。本阶段不打开浏览器，不改代码。

## 输入
目标页面（一次最多 2 个，超过请分批）：
- AICenter.vue（+ PromptSettings.vue、AIExampleWorkbench.vue、PhoneModelTemplates.vue、PhoneComposition.vue、PhoneTemplateInfo.vue、AIResultsField.vue、AIRenderImage.vue）
- InventoryCenter.vue（+ InventoryRecord.vue）
- PhoneColors.vue
- Customers.vue
- MailSettings.vue（+ SocialLoginSettings.vue）
- PaymentSettings.vue、AirwallexSettings.vue、StripeSettings.vue
- AIServiceSettings.vue、AIUsage.vue
- Dashboard.vue
- 订单相关：OrderDetails.vue、OrderProgress.vue、OrderRefund.vue、OrderCustomer.vue（挂在 orders 资源下，要和 resources.js 的 orders 一起看）
以上均在 frontend/admin/src/ 下。同时读取 api.js，确认页面实际调用了哪些接口。

## 采集内容
1. 页面结构：template 中的区域、Tab（el-tabs 的 name/label）、卡片、表格、弹窗/抽屉及触发条件。
2. 字段：表单控件（label、v-model 绑定字段名、控件类型、required/rules、disabled 条件、v-if 出现条件、选项来源）、表格列（prop/label/formatter）。
3. 操作：按钮文案、@click 处理函数名、是否二次确认、调用的接口（方法+路径）、成功/失败提示文案原文。
4. 状态：页面中出现的状态值与展示文案、按状态显示的操作（v-if / disabled 条件）。
5. 权限：can('xxx') 等权限判断，写清哪个按钮或区域受控。
6. 接口调用清单：该页面调用的所有 api 路径，原样列出，后续与 urls.py 对齐。
7. 未保存提醒、并发修改保护等交互保护：只记录存在与触发条件。

## 规则
- 条件渲染（v-if / v-show / disabled）必须写进「出现条件」列。
- 文案、按钮名、提示语原样抄录，不改写。
- 看不懂的逻辑写「待确认」，附文件与行号；不要根据函数名推业务含义。
- 不抄录任何密钥、Token 的具体值。

## 输出
docs/takeover/03-手写页/<页面名>.md
docs/takeover/03-手写页/采集索引.md

单页模板：
# <页面名>
- 源码文件：（含子组件）
- 路由：（来自 01 地图）
- 权限：
## 页面结构
| 区域 | 内容 | 出现条件 | 来源行号 |
## 字段
| 区域 | 字段名 | 绑定key | 控件 | 必填/禁用条件 | 选项 | 出现条件 | 来源 |
## 操作
| 按钮 | 所在区域 | 处理函数 | 调用接口 | 二次确认 | 反馈文案 | 出现/禁用条件 | 来源 |
## 状态与展示
| 状态值 | 展示名 | 出现位置 | 可见操作 | 来源 |
## 调用接口清单
| 方法 | 路径 | 触发场景 | 来源 |
## 待确认问题

## 交付前检查
1. 每个按钮是否都记录了调用的接口或「纯前端操作」？
2. 条件渲染是否都标了出现条件？
3. 接口清单是否可与 urls.py 逐条对上？
完成后停止。
```

---

## 提示词 3：接口地图（替代原「抓在线接口文档」）

```text
请读取 backend/config/urls.py 及其引用的视图文件，生成后台接口地图。
本阶段不调用接口、不启动服务。

## 输入
- backend/config/urls.py
- backend/management_api/ 下被 urls.py 引用的模块：views.py、inventory.py、orders.py、ai_service.py、ai_generation.py、ai_reporting.py、payments.py、stripe_payments.py、airwallex_payments.py、refunds.py、customers.py、customer_auth.py、mail_service.py、supplier_orders.py、direct_terminal.py 等
- serializers.py、permissions.py

## 先分类，再整理
按路径前缀分成五类，每类单独一节：
1. 后台管理：api/v1/admin/（含 router.register 自动生成的 CRUD 路由，展开为 list/detail 及 ViewSet 额外 @action）
2. 用户端：api/v1/store/、api/v1/catalog/
3. 支付与回调：api/v1/payments/ 及各 webhook
4. 设备与终端：api/v1/terminal/、api/v1/debug-terminal/、supplier-order-files、supplier-images
5. 认证与健康检查：api/v1/auth/、api/health/

本次只详细整理第 1 类；其余类别只出简表（方法、路径、视图类、一句话用途或「待确认」）。

## 第 1 类每条接口记录
方法 | 路径 | 视图类/ViewSet | 对应资源key（与 01 地图关联） | serializer | 权限类（ModelPermissions / AccessAdministration / 自定义） | 请求字段 | 返回关键字段 | 额外 @action | 来源 | 证据状态

## 规则
- 先看 DefaultRouter 的 router.register 才能确定 CRUD 路由，不要漏掉动态生成的路径。
- 请求/返回字段以 serializer 为准；view 里手动读取的字段另列。
- 标注为 Retired 的接口（如 RetiredTerminalAPI）标「已退役」。
- 不把 test_*.py 里的调用当作接口规范，只在「线索」列注明。
- 对 supplier / device / payment 等外部对接视图，只记录入口、鉴权方式、回调方式，不展开对方系统的规则。

## 输出
docs/takeover/04-接口地图.md（分类总览、后台接口明细、其余类别简表、与前端调用的对照、待确认问题）

## 对照检查（必做）
把 03-手写页 的「调用接口清单」与本接口地图对齐，列出：
A. 前端调用了但 urls.py 找不到的路径；
B. 后台接口存在但前端没有任何调用的路径（标「后端存在，后台未使用」）。

完成后停止。
```

---

## 提示词 4：模块整理 + 差异清单（源码版第 3 步）

```text
请基于 01、02、03、04 的产出，并核对后端模型，整理目标模块的结构化结果。
不重新读取全仓库；只在需要核对时读取 backend/management_api/models.py、serializers.py 中与目标模块相关的部分。

## 输入
目标模块：<例如：打印订单 / 商品与库存 / AI 中心 / 支付配置 / 价格与套餐>
资料目录：docs/takeover/
额外源码范围：models.py 相关 Model、serializers.py 相关 Serializer、对应业务文件（如 orders.py、refunds.py、order_progress.py）

## 整理内容
1. 页面功能矩阵：页面、用途（以页面标题/副标题原文为准）、关键输入、关键输出/列表列、主要操作、关联页面。
2. 字段字典：合并同模块字段，保留所属页面、展示形式、必填/可见条件、选项；增加一列「模型字段」（对应 models.py 的字段名与类型）。
3. 单据与状态：从 models.py 的 choices / 状态字段、displayLabels、页面 v-if 条件整理「状态 → 展示名 → 可见操作」。状态流转只写代码中明确出现的转换（赋值位置），其余标「候选」。
4. 差异清单（本步核心产物）：
   - 模型有、页面未暴露：字段名、模型位置、是否在 serializer 中返回 → 写「后端存在，后台未暴露」
   - 页面有、模型无：多为计算字段或聚合，标明来源
   - 状态/枚举在模型、displayLabels、页面三处的不一致
   - 前端权限（viewPermissions）与后端权限（ModelPermissions）的不一致
   - 前端调用接口与后端接口的不一致（引用 04 对照结果）
5. 待确认清单：汇总所有说不清的点，写来源、无法确认的原因、建议补充的材料（只写「询问业务同事」「补充供应商文档」这类，不编造人名）。

## 规则
- 每条结论带 文件:行号 与证据状态（源码声明 / 模型确认 / 待确认）。
- 同名字段、枚举有差异时并列保留，不静默合并。
- 迁移文件、seed、测试只可作为「线索」，不得作为规则依据。
- 页面名、按钮名不得直接写成业务结论。

## 输出
docs/takeover/05-模块整理/<模块名>-页面功能矩阵.md
docs/takeover/05-模块整理/<模块名>-字段字典.md
docs/takeover/05-模块整理/<模块名>-单据与状态.md
docs/takeover/05-模块整理/<模块名>-差异清单.md
docs/takeover/05-模块整理/<模块名>-待确认清单.md

## 交付前检查
1. 五份文档的页面数、字段名、状态名是否一致？
2. 差异清单每一项是否都有两端的来源引用？
3. 是否没有补写源码里没有的规则？
完成后停止。
```

---

## 提示词 5（可选）：浏览器抽查，只验证源码覆盖不到的部分

前四步完成后，仅对「手写页」里存疑的交互点核对。此时才需要登录后台。

```text
@Chrome
请使用当前已登录的后台页面，对以下存疑点做只读核对。目的是验证源码结论，不是重新采集。

核对清单：<从 05 的待确认清单里挑出的条目，每条写明：页面、控件/按钮、想验证什么>
账号/角色：<当前账号>
输出：docs/takeover/06-页面抽查记录.md

只读边界：
1. 不点击保存、提交、删除、退款、同步、推单、支付、发送测试邮件、连接检查等会产生副作用的按钮；只记录名称与可见/禁用状态。
2. 不切换账号、租户；弹窗和下拉只查看，看完关闭。
3. 不查看或记录密钥、Token 的明文。
4. 与源码不一致时，两边并列写出，标「页面抽查」与「源码声明」，不要自行裁决。

每条核对输出：核对项 | 源码结论 | 页面所见 | 是否一致 | 备注（含出现条件）
完成后停止。
```

---

## 提示词 6：沉淀知识宝典（在原文基础上加了源码出处）

```text
请把 docs/takeover/ 下与「<模块名>」相关的材料整理为「POPOMO 后台知识宝典 / <模块名>」第一版。
材料：01 地图、02/03 页面记录、04 接口地图、05 模块整理与差异清单，以及 docs/ 下已有的相关说明（如 docs/inventory-management.md、docs/payment-refunds.md、docs/supplier-orders.md，存在才引用）。

输出一份 Markdown，包含：
1. 模块服务的业务场景、角色与上下游；
2. 关键流程、状态与主要操作；
3. 关键页面、字段、枚举值与接口对应关系；
4. 特殊规则、历史问题、「后端存在、后台未暴露」的能力；
5. 待确认内容；
6. 资料来源：每个关键结论写出对应源码文件与行号（或资源key / 路由），便于代码变更后回查。

要求：同类信息合并，字段与状态用表格；材料已明确的直接写，两种说法或无法判断的标「待确认」；与 docs/ 旧说明冲突时并列保留并标「历史参考」，不静默覆盖。
输出到 docs/knowledge/<模块名>.md。
```

后续有新代码或新版本时，用「补充新资料」模式：先读已有模块知识，再把本次改动补回原文，并在文末记录依据的 commit 或变更文件。

---

## 建议的执行顺序

1. 提示词 1：只读三个声明文件，出全局地图，不需要登录后台。
2. 提示词 2A：一次覆盖所有通用资源。
3. 提示词 2B：按「订单 → 库存 → AI 中心 → 支付与邮件 → 其余」分批，每批 1 到 2 个页面。
4. 提示词 3：接口地图，并完成与前端调用的对照。
5. 提示词 4：每次一个模块，差异清单即是和研发沟通的问题列表。
6. 提示词 5：只对差异清单里仍存疑的交互点抽查。
7. 提示词 6：模块确认后再沉淀。

注意：`App.vue`、`ResourcePage.vue` 和各手写页我还没逐个读过，具体行为以实际读取为准；提示词已要求 AI 读不到就标「未读取」。
