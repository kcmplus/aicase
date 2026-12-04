# Dev 自动构建与部署

目标环境：`https://devpopomoshop.chunpat.cc`，与生产站共用主机 `2.25.179.110`，CI 使用受限的 `aicase-dev:22`。
测试站使用独立的服务、数据库、运行密钥及媒体目录。

## 日常使用

- 推送到 `dev`：测试 → 构建 → 备份 → 数据库迁移 → 发布 → 检查在线服务。
- PR 合并到 `dev`：由合并产生的 push 触发同一流程，只部署一次。
- PR 尚未合并：只检查和构建，不读取部署密钥，不部署。
- `main` 的普通推送不部署 dev。
- 手动重试：仓库 **Actions → Dev · build and deploy → Run workflow → 选择 dev**。
- 测试、构建和上传在同一个 runner 完成，构建包直接经 SSH 上传服务器，不再上传或下载 GitHub Actions Artifact；连续发布串行执行，不中断已开始的迁移。
- 旧提交的运行不能覆盖当前 dev 分支的新版本。需要回退时，将修复或 revert 提交推送到 dev。

工作流：[`dev.yml`](../../.github/workflows/dev.yml)，共用验证与打包步骤位于 [build-dev/action.yml](../../.github/actions/build-dev/action.yml)。部署作业仍绑定 `dev` Environment；PR 和关闭部署开关时使用无部署权限的构建作业。GitHub 不再提供该流程的构建包下载；失败后需重新运行完整作业，服务器的版本目录和回滚机制保持不变。此调整不免除 Actions 运行时长额度，也不改变正式环境工作流。

触发方式遵循 [GitHub push / pull_request 事件](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)。

## GitHub 配置

仓库 **Settings → Environments → dev**：部署分支限制为 `dev`，配置以下 Environment secrets。

| 名称 | 内容 | 用途 |
| --- | --- | --- |
| `DEV_SSH_PRIVATE_KEY` | 专用于此 dev 主机的完整 SSH 私钥 | Actions 登录服务器 |

仓库 **Settings → Secrets and variables → Actions → Variables**：

| 名称 | 值 | 用途 |
| --- | --- | --- |
| `DEV_DEPLOY_ENABLED` | `true` | 开启构建成功后的部署；设为 `false` 暂停部署，测试构建仍执行 |

`DEV_DEPLOY_ENABLED` 必须是 **Repository variable**，不能只放在 Environment variables 中；作业开始前就需要判断这个开关。主机、端口、用户名、域名已写在工作流和服务器模板中，不必再填一套变量。

OpenAI Key、数据库密码、Django 密钥不进入 GitHub 构建包。应用配置留在服务器 `/etc/aicase-dev/backend.env`；OpenAI 凭据在 dev 后台「AI 生图配置」中独立设置。本地的 Key 和数据库不会自动复制到 dev。

有关环境权限和密钥，参见 [GitHub 环境配置](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)。

## 服务器结构

| 项目 | 位置 |
| --- | --- |
| 代码发布 | `/opt/aicase-dev/releases/<运行号>-<重试号>-<commit>/` |
| 当前版本 | `/opt/aicase-dev/current` 软链接 |
| 后端服务 | `aicase-dev.service`，仅监听 `127.0.0.1:18011` |
| 库存与机型同步 | `aicase-dev-inventory.timer`，每 5 分钟同步已启用设备，并自动新增、关联机型；新机型默认停用，底图另行导入 |
| 图片清理 | `aicase-dev-ai-cleanup.timer`，部署时自动启用，每小时清理到期生成图片，保留任务与费用 |
| 后端配置 | `/etc/aicase-dev/backend.env`，root 持有，测试服务组可读 |
| 数据库 | PostgreSQL 17，数据库和用户均为 `aicase_dev` |
| 上传文件 | `/var/lib/aicase-dev/media` |
| 发布前备份 | `/var/lib/aicase-dev/backups/<发布编号>/` |
| 宝塔 Nginx 配置 | `/www/server/panel/vhost/nginx/devpopomoshop.chunpat.cc.conf` |
| HTTPS 证书 | `/etc/letsencrypt/live/devpopomoshop.chunpat.cc/` |

目标主机使用 Debian 12、Python 3.11 和 PostgreSQL 17。仓库的 `ssh_known_hosts` 固定了通过已可信的管理连接核对的 SSH 主机公钥。Actions 的私钥仅通过受限命令传输校验过的归档。服务器预装 `receive.sh`、`deploy.sh` 和 systemd 单元。CI 以测试服务用户解包、备份和迁移，只能用 sudo 控制列出的测试服务。修改服务器端脚本或单元时，由管理员核对并安装到主机。

### 从旧测试主机迁入

1. 将旧机的测试配置 `/etc/aicase-dev/backend.env` 和 CI **公钥**放入新机 root 私有目录。通过可信 SSH 传输。首次初始化运行 `bash bootstrap.sh /绝对路径/backend.env /绝对路径/ci.pub`。它使用已有 PostgreSQL 17、宝塔 Nginx 和 certbot，创建测试角色、数据库和 HTTPS 站点。已有实例应跳过初始化。
2. 将旧站当前版本复制到测试发布目录，按本机 Python 重建虚拟环境并设置 `current`。在单独临时库试恢复 PostgreSQL custom dump，核对容量、依赖和数据库兼容性。
3. 正式切换前阻止旧站写入、等待在途任务、停旧测试服务及定时器，保存数据库、媒体和私有配置。以测试角色将完整快照一次性恢复到空的 `aicase_dev`，校验数据库、序列、媒体文件及配套加密密钥。使用已迁入版本检查 Django 和 API，随后启动新机的 API 和三个测试定时器。已有数据通过 `current` 走升级路径。
4. 旧站保留备份。历史链接和渠道回调仍可能使用旧域名，旧入口可由 Nginx 代理至新站。新站开放写入后，如需回退，应先迁回新增的数据再切换。
5. 合入 `dev` 后检查对应 Actions 的部署作业、公网健康接口、后台、设备入口和服务器上的 `current/VERSION`。正式机上的生产服务由单独流程维护。

首次发布导入默认目录、AI 案例和供应商提供的两个手机底图。后续发布保留后台管理的数据，不重新覆盖目录或密码。dev 是独立数据库，管理员通过以下命令创建：

```sh
sudo -i
set -a
source /etc/aicase-dev/backend.env
set +a
runuser -u aicase-dev -- /opt/aicase-dev/current/.venv/bin/python /opt/aicase-dev/current/backend/manage.py createsuperuser
```

## 发布与故障处理

发布先安装新版本依赖，不影响当前版本。切换前进入短暂维护状态，等待已有 AI 任务完成（最多 5 分钟）；仍有任务时本次发布退出，旧版本继续服务。暂停服务后备份数据库、上传文件和配置，再迁移、切换版本并检查 API。发布后的公网检查同时覆盖用户端相关入口和后台。

健康检查失败会尝试恢复上一版代码；**不会自动反向迁移或覆盖数据库**。数据库结构变更应保持与上一版兼容。首次部署失败时保留维护状态，避免展示半初始化站点。

```sh
# 服务状态与日志
systemctl status aicase-dev
journalctl -u aicase-dev -n 100 --no-pager

# 当前版本
cat /opt/aicase-dev/current/VERSION

# Nginx 修改后先检查再重载
nginx -t && nginx -s reload

# 查看续期任务
systemctl status certbot.timer

# AI 图片到期清理（发布维护期间跳过）
systemctl status aicase-dev-ai-cleanup.timer
journalctl -u aicase-dev-ai-cleanup -n 50 --no-pager
```

发布备份中含数据库和加密密钥，存放在测试用户私有目录；迁机快照存放在 root 私有目录。当前不自动删除历史发布和备份；需定期检查磁盘，确认可用备份后再清理。重新执行失败运行会使用新的重试编号。

设备端地址示例：`https://devpopomoshop.chunpat.cc/device.html?lang=en-US&station=DEV-01`。当前设备排队仍是浏览器演示，尚未接入真实跨设备队列与厂商打印接口；部署不会改变这一点。
