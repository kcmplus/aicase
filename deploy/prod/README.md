# Production：通过版本标签发布

生产地址：`https://popomoshop.com`，原地址 `https://popomo.chunpat.cc` 保留访问，服务器 `2.25.179.110`，SSH `root:22`。
服务器为 Debian 12 / Python 3.11 / PostgreSQL 17；数据库、媒体、密钥均独立于 dev。

## 查看生产站流量

后台工作台的「网站流量（Cloudflare）」会打开 [Cloudflare Web Analytics](https://dash.cloudflare.com/?to=/:account/web-analytics)。使用有站点读取权限的 Cloudflare 账号选择 `popomoshop.com`。

- 看顾客访问趋势时，选择时间段，按 Host 筛选 `popomoshop.com`，按 Path 选取顾客页面，排除后台路径。主入口路径为 `/`。Visits 表示从外站或直接打开的访问次数，同一顾客可以有多次访问。可按来源、国家和设备类型细分。[筛选维度](https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/)
- 看请求总量和带宽时，进入该域名的 Analytics → HTTP Traffic。图片、脚本和 API 都会产生请求。[域名流量指标](https://developers.cloudflare.com/analytics/account-and-zone-analytics/zone-analytics/)
- 顾客端通过 URL 片段切换设计、结算等步骤。报表中的首页浏览量无法区分这些业务动作；付款转化需以服务端核实到账的订单为准。

2026-12-07 从公网检查，生产首页和 `/admin/` 的 HTML 均含 Cloudflare 统计脚本。Chrome 加载首页时，脚本返回 HTTP 200，向同域 `/cdn-cgi/rum` 上报返回 HTTP 204。站点报表中的聚合数值仍需登录 Cloudflare 核对。

### 工作台读取 Cloudflare API

在 Cloudflare 创建限定到该账号、权限为 `Account → Account Analytics → Read` 的令牌。在服务器的 `/etc/aicase-prod/backend.env` 配置以下三项，发布对应版本并重启 `aicase-prod` 后生效。

| 环境变量 | 取值 |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
| `CLOUDFLARE_WEB_ANALYTICS_SITE_TAG` | Web Analytics 站点的 `site_tag`，可在已登录的报表 GraphQL 请求变量或 RUM API 的站点列表中核对。Zone ID 和页面脚本里的 site token 用途不同。 |
| `CLOUDFLARE_ANALYTICS_TOKEN` | 服务端专用只读 API Token |

超级管理员打开工作台后，`GET /api/v1/admin/dashboard/traffic/` 由 Django 调用 Cloudflare GraphQL 的 `rumPageloadEventsAdaptiveGroups`。可切换最近 24 小时、7 天、30 天（查询参数 `period=24h|7d|30d`，默认 24h），主机限定为 `popomoshop.com`；按 `requestPath_neq: "/admin"` 与 `requestPath_notlike: "/admin/%"` 同时过滤，再聚合浏览量和访问次数。该筛选也适用于已采集的历史数据。报表显示总量、每次访问浏览量、UTC 小时或日期趋势，并列出来源（按访问次数）、国家或地区与设备（按浏览量）各前五名。首尾时间桶只含所选时段内的数据。各时段独立缓存 5 分钟；Cloudflare 拒绝查询或返回不完整数据时显示错误。[GraphQL 查询筛选](https://developers.cloudflare.com/analytics/graphql-api/features/filtering/) · [站点标识查询](https://developers.cloudflare.com/api/resources/rum/subresources/site_info/)

### 停止采集后台页面

若要让 Cloudflare 今后只在顾客页面注入统计脚本，在生产域名打开 **Rules → Configuration Rules → Create rule**，使用自定义表达式：

```text
(http.host eq "popomoshop.com" and
 (http.request.uri.path eq "/admin" or starts_with(http.request.uri.path, "/admin/")))
```

选择 **Disable Real User Monitoring (RUM)**，打开该设置并发布。该设置仅影响浏览器统计脚本的自动注入，网络请求和带宽仍计入 HTTP Traffic。若通过 Rulesets API 管理，在 zone 的 `http_config_settings` 阶段添加单条 `set_config` 规则，参数为 `{"disable_rum": true}`；使用限定到生产 zone 的 `Config Settings Write` 运维令牌。[配置规则及优先级](https://developers.cloudflare.com/rules/configuration-rules/settings/#disable-real-user-monitoring-rum) · [规则 API](https://developers.cloudflare.com/rules/configuration-rules/create-api/)

验收时在浏览器分别重新打开首页和 `/admin/login`，查看 Network。首页应加载 `static.cloudflareinsights.com/beacon.min.js` 并发出 RUM 上报，后台页面应无该脚本。前述 2026-12-07 记录为配置规则前的观测。

## popomoshop.com 域名接入（2026-11-10）

生产站已登记在宝塔「网站 → PHP 项目」列表，名称 `popomoshop.com`，备注
`POPOMO 生产网站`，沿用原 `aicase-prod` 的站点 ID 2。这里的 PHP 项目只是宝塔的
通用站点分类，业务后端仍是 Django / Gunicorn，没有启用 PHP。
绑定 `popomoshop.com`、`www.popomoshop.com`、`popomo.chunpat.cc` 三个域名。
HTTP 自动跳转 HTTPS，www 跳转根域名，旧域名继续独立访问。
本次仅调整网站登记、Nginx 和 TLS，没有发布本地业务代码或迁移业务数据库。

- GoDaddy：`A @ = 2.25.179.110`，删除 `Parked`；`CNAME www = popomoshop.com`。
- 服务器环境配置的 `DJANGO_ALLOWED_HOSTS` 和 `DJANGO_CSRF_TRUSTED_ORIGINS`
  已加入新域名及 www，保留旧域名。
- 三个域名共用 `/etc/letsencrypt/live/popomoshop.com/` 的 SAN 证书，
  本次有效期至 2027-02-08；现有 `certbot.timer` 和 Nginx deploy hook 负责续期及重载。
- 原发布脚本及 GitHub 健康检查仍使用 `popomo.chunpat.cc`，
  不得移除旧域名解析。原证书目录仍保留，满足现有发布脚本的前置检查。
- 支付渠道返回地址、外部 Webhook、供应商文件域名未因本次接入自动修改；
  后续配置支付时使用新域名，历史订单冻结的返回地址继续保持原值。

### 宝塔暂停／恢复

当前唯一站点配置为 `/www/server/panel/vhost/nginx/popomoshop.com.conf`，
来源为本目录 `nginx.popomoshop.conf`。原 `aicase-prod.conf` 和
`aicase-popomoshop.conf` 已移出生效目录，避免绕过暂停或产生重复域名。

HTTPS server 必须放在 HTTP server 前，且文件中**第一个 root** 必须是宝塔登记的
`/opt/aicase-prod/current/frontend/storefront`。宝塔原生 `GetRunPath` 只读取第一个 root；
若先出现 ACME 的 root，会误判运行目录，导致暂停无法替换业务目录。
`nginx.locations.conf` 不再含 root，bootstrap 的旧域名 HTTPS 模板也已相应补上 root。

运行时包括两个文件：`/etc/aicase-prod/nginx.canonical.conf`（www 跳转）和
`/etc/aicase-prod/nginx.locations.conf`（业务路由）。宝塔暂停时替换根目录并注释 include，
因此首页、后台、API、静态及媒体路径同时显示宝塔停用页，三个域名均不能继续访问业务。
HTTP 的 ACME 验证路径仍可用，避免暂停期间证书续期失败。恢复由宝塔原生逻辑完成。
暂停网站不等于停止后台服务或定时任务；公网支付通知也会被暂停，应在业务允许时操作。

2026-11-10 已直接调用服务器安装版本的宝塔原生 `SiteStop` / `SiteStart` 验证：
18 个 HTTPS 路径检查均显示停用页，三个域名的 HTTP ACME 验证保持可用；
恢复后新旧域名的首页、后台、健康接口、目录接口和脚本恢复正常，最终状态为运行中。
没有修改宝塔程序源码。现有发布流程不覆盖站点配置，也不会主动解除宝塔暂停。

配置和面板站点数据库的变更前备份位于服务器：
`/etc/aicase-prod/baota-backup-20261110T074604Z/`。
更早的域名／私有环境备份位于 `/etc/aicase-prod/domain-backup-20261110T072719Z/`。
备份可能包含私有数据，不复制到仓库。当前宝塔站点数据由其 `public.M` 层管理，
实际位于 `data/db/site.db`，不要误改旧的空 `data/default.db`。

### 新服务器接入

先按下文初始化原生产站，再登记宝塔站点及三条域名记录。
确认 DNS 和 HTTP ACME 验证路径可用后申请覆盖三个域名的证书：

```bash
certbot certonly --webroot -w /var/lib/aicase-prod/acme \
  --cert-name popomoshop.com -d popomoshop.com -d www.popomoshop.com -d popomo.chunpat.cc
```

备份已有配置后，将 `nginx.canonical.conf`、`nginx.locations.conf` 放入 `/etc/aicase-prod/`，
并将完整 `nginx.popomoshop.conf` 安装为宝塔登记名称对应的站点配置。
同步退役旧的重复域名配置，执行 `nginx -t` 后重载。root 与路由文件应一起升级，
不能只把不含 root 的新路由文件覆盖到仍依赖其中 root 的旧站点配置。
新旧域名白名单追加到原私有环境配置后重启 API，保留已有密钥及其他允许域名。
已合并进宝塔的服务器不要重新运行旧 bootstrap；它会因域名已由其他站点配置接管而退出。

## GitHub 发布

1. 将审核通过的代码合入 `main`，给候选版本创建并推送版本标签，例如 `v1.2.3`。可以提前准备多个候选版本。
2. 准备上线时打开 GitHub **Releases → Draft a new release → Choose a tag**，从列表中选中要上线的版本。填写发布说明，保持 **Set as a pre-release** 未勾选，然后点击 **Publish release**。
3. 在 **Actions → Prod · deploy release tag** 查看所选标签的测试、构建、备份、迁移及生产 HTTPS 检查结果。发布 Release 后，以部署作业成功为上线完成的依据。

生产作业由正式 Release 的 `published` 事件触发。推送标签、保存草稿和发布预发布版本均不会启动部署。选中的标签使用 `v数字.数字.数字` 格式，支持轻量和附注标签。工作流在构建前和上传前核对标签指向，并验证提交属于 `main` 历史，因此可以选择较早的候选版本。首次启用时，从已包含这份生产工作流的提交开始打发布标签。

首次切换前，在 **Settings → Rules → Rulesets** 启用匹配 `v*.*.*` 的标签规则，限定发布人员创建标签并保护已有版本号。GitHub 从标签指向的提交读取工作流，因此要先落实标签创建权限，再向这些标签开放生产环境。

在 **Settings → Environments → prod** 配置生产发布来源。

| 配置 | 值 |
| --- | --- |
| Deployment branches and tags | 选择 Selected branches and tags。切换后只保留类型为 Tag 的 `v*.*.*`，移除原有 Branch 类型的 `main` |
| Environment secret `SSH_PRIVATE_KEY` | 已授权访问生产主机的 SSH 私钥 |
| Environment secret `SSH_KNOWN_HOSTS` | 经验证的 `2.25.179.110` SSH 主机密钥 |

不需要配置 `PROD_DEPLOY_ENABLED` 或其他变量。主机和域名已固定在工作流中。
SSH 使用严格主机密钥校验。服务端配置和业务密钥不上传 GitHub，也不进入构建包。

## 首次准备服务器

先将 `popomo.chunpat.cc` 的 A 记录指向 `2.25.179.110`，移除不适用的 AAAA 记录。
将 `deploy/prod/` 中的脚本和模板复制到服务器私有目录，以 root 执行：

```bash
bash bootstrap.sh --prepare-only
# DNS 生效后：
bash bootstrap.sh
```

脚本从 PostgreSQL 官方 PGDG 仓库安装 17，创建 `aicase_prod` 数据库及普通同名角色，
生成独立密钥和服务配置，添加单独的宝塔 Nginx 配置，并申请/自动续期 HTTPS 证书。
已有站点配置不被覆盖。数据库只需监听本机，不需要向公网开放 5432。
重复运行保留已有数据库、密码和密钥；首次发布前新域名处于维护状态。

第一次成功发布后创建网站管理员（交互输入，密码不写进命令历史）：

```bash
sudo -i
set -a
source /etc/aicase-prod/backend.env
set +a
runuser -u aicase-prod -- /opt/aicase-prod/current/.venv/bin/python \
  /opt/aicase-prod/current/backend/manage.py createsuperuser
```

在生产后台独立配置邮件、AI 和支付服务。不会从 dev 复制订单、用户、密码或支付密钥。
首次发布只导入项目自带目录、AI 样式及手机底图；后续发布保留后台数据。

## 文件及服务

| 内容 | 位置 |
| --- | --- |
| 发布目录 / 当前版本 | `/opt/aicase-prod/releases/` / `/opt/aicase-prod/current` |
| API | `aicase-prod.service`，`127.0.0.1:18012` |
| 数据库 | PostgreSQL 17，`127.0.0.1:5432`，`aicase_prod` |
| 私有环境配置 | `/etc/aicase-prod/backend.env`，root-only 600 |
| 上传图片 | `/var/lib/aicase-prod/media/` |
| Nginx 站点 | `/www/server/panel/vhost/nginx/popomoshop.com.conf` |
| HTTPS 证书 | `/etc/letsencrypt/live/popomoshop.com/`（三个域名） |
| AI 图片清理 | `aicase-prod-ai-cleanup.timer`，每小时 |
| 发布前备份 | `/var/lib/aicase-prod/backups/<运行号>-<重试号>-<提交>/` |
| 每日备份 | `/var/lib/aicase-prod/daily-backups/<UTC时间>/` |

每日备份在首次发布成功后启用，北京时间 04:40 左右执行，保留至少 14 天。
包含数据库 custom dump、媒体文件和私有环境配置；仅成功备份后清理过期每日快照。
发布前备份不自动删除。备份与线上数据在同一台机器，需另行配置异地副本以防主机故障。
每日在线备份的数据库具有一致性快照，媒体文件在备份期间仍可能变化；发布前备份则在维护期停 API 后执行。

可在宝塔「计划任务 → Shell 脚本」以 root 手动调用以下命令，也可通过宝塔「文件」下载备份：

```bash
/usr/local/sbin/aicase-prod-backup
```

systemd 已安排每日执行，无需再添加重复的宝塔定时任务。文件不会自动登记到宝塔 PgSQL 备份列表。
`pg_restore --list` 仅检查备份目录可读，不等同于完整恢复演练；`.dump` 使用 `pg_restore` 恢复。

## 发布失败与恢复

发布先准备新版本，再进入维护模式，等待 AI 任务结束（最多 5 分钟），停 API 后备份。
备份失败不会执行迁移。迁移完成后原子切换代码，检查健康接口和目录接口，成功后恢复访问。
新版本失败时尝试切回旧代码；**不自动反向迁移或覆盖数据库**。
数据库变更需兼容上一版代码；旧版本也无法健康运行时保留维护模式，并在日志中提示处理。
首次发布失败保留维护模式。公网检查失败会让工作流失败，需要检查 DNS/TLS/Nginx；它不会触发数据库恢复。

```bash
systemctl status aicase-prod
journalctl -u aicase-prod -n 100 --no-pager
journalctl -u aicase-prod-backup -n 50 --no-pager
systemctl list-timers aicase-prod-backup.timer aicase-prod-ai-cleanup.timer
cat /opt/aicase-prod/current/VERSION
nginx -t
```

回退通常通过在 main 创建 revert/修复提交，为修复版本打标签，再选择该标签发布正式 Release 完成。保留的发布目录和备份用于事故恢复；
恢复数据库前应先停止写入并保留当前数据，不直接对在线数据库执行覆盖恢复。


## 库存同步（2026-11-20）

发布包新增 `aicase-prod-inventory.service` / `.timer`，每五分钟查询启用连接的设备资料、库存和模板。15 分钟未获得有效库存快照时，扫码机型列表会返回 `updating`；设备名称仍可读取，不能据此判断库存可用。定时任务不会下单、收款、推单或开印。

发布期间维护标记阻止任务启动，备份和迁移前停止旧同步进程；健康检查完成、移除维护标记后启用定时器。服务使用生产普通用户和现有私有环境文件，只允许写入媒体目录以导入供应商模板。首次恢复可手动启动一次 `aicase-prod-inventory.service`，并检查结果及公开机型接口；不能只看到 timer active 就认定同步成功。

本次本地配置补齐不代表服务器已安装该定时器。
