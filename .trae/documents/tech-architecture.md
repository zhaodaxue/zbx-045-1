## 1. 架构设计

```mermaid
flowchart LR
    subgraph "前端 (React + Vite)"
        A["首页 - 工位卡片"]
        B["预约弹窗"]
        C["队列侧栏"]
    end
    subgraph "后端 (Express)"
        D["工位状态 API"]
        E["预约提交 API"]
        F["完成维修 API"]
    end
    subgraph "数据层"
        G["本地 JSON 文件 (data.json)"]
    end
    A --> D
    B --> E
    C --> D
    D --> G
    E --> G
    F --> G
```

## 2. 技术说明

- **前端**：React@18 + Tailwind CSS@3 + Vite + Zustand
- **初始化工具**：vite-init (react-express-ts 模板)
- **后端**：Express@4 + TypeScript (ESM)
- **数据库**：本地 JSON 文件 (`api/data.json`)
- **部署**：Docker Compose 一键启动前后端

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页，展示双工位状态、预约入口 |

前端为单页应用，仅一个路由。

## 4. API 定义

### 4.1 获取工位状态

```
GET /api/stations
Response: {
  stations: [
    {
      id: "A",
      current: { nickname: string, description: string, queueNumber: number } | null,
      waitCount: number,
      estimatedMinutes: number,
      completedToday: number,
      queue: Array<{ queueNumber: number, nickname: string, description: string }>
    },
    {
      id: "B",
      ...
    }
  ]
}
```

### 4.2 提交预约

```
POST /api/reserve
Body: { stationId: "A" | "B", nickname: string, description: string }
Response: { queueNumber: number, stationId: string, message: string }
```

### 4.3 完成维修

```
POST /api/complete
Body: { stationId: "A" | "B" }
Response: { success: boolean, nextInLine: { nickname: string, queueNumber: number } | null }
```

### 4.4 重置今日数据

```
POST /api/reset
Response: { success: boolean }
```

## 5. 服务端架构图

```mermaid
flowchart TD
    "Router (Express)" --> "StationController"
    "StationController" --> "StationService"
    "StationService" --> "JsonRepository"
    "JsonRepository" --> "data.json"
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Station ||--o{ QueueItem : has
    Station {
        string id PK
        QueueItem current
        int completedToday
    }
    QueueItem {
        int queueNumber PK
        string nickname
        string description
        string stationId FK
    }
```

### 6.2 数据定义

`api/data.json` 初始结构：

```json
{
  "stations": {
    "A": {
      "current": null,
      "queue": [],
      "completedToday": 0
    },
    "B": {
      "current": null,
      "queue": [],
      "completedToday": 0
    }
  },
  "nextQueueNumber": 1
}
```

字段说明：
- `current`：当前正在维修的对象，null 表示空闲
- `queue`：等待队列数组，按提交顺序排列
- `completedToday`：今日已完成单数
- `nextQueueNumber`：下一个排队序号（全局递增）
