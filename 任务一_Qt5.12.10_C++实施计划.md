# 任务一：Qt 5.12.10 + C++ 工艺参数配置工具实施计划

## 1. 文档用途

本文档用于指导 AI 或开发人员在 **Qt 5.12.10、C++、Qt Widgets** 环境中实现“工艺参数配置工具”。执行者应按阶段完成，每完成一个阶段都要编译和验证，不要一次性生成全部代码后再统一排错。

原始任务要求包括：

- 使用 `QMainWindow` 创建桌面主窗口。
- 使用 `QTabWidget` 创建“基本参数”“高级参数”“参数配置表1”“参数配置表2”四个标签页。
- 支持参数查看、编辑、添加、删除、保存、重置、导入和导出。
- 表1使用 `QStandardItemModel`，并演示 `QDataWidgetMapper` 数据绑定。
- 表2使用自定义 `QAbstractItemModel` 和表格编辑代理。
- 支持 Excel 参数导入和导出。

## 2. 已知环境与技术约束

### 2.1 固定技术栈

| 项目 | 选择 |
|---|---|
| Qt 版本 | Qt 5.12.10 |
| 界面框架 | Qt Widgets |
| 编程语言 | C++11 |
| UI 设计 | Qt Designer `.ui` 文件为主，C++ 补充动态逻辑 |
| 构建工具 | qmake，使用 `.pro` 工程文件 |
| 数据持久化 | Qt JSON API：`QJsonDocument`、`QJsonObject`、`QJsonArray` |
| 表格1模型 | `QStandardItemModel` |
| 表格2模型 | 自定义 `ParameterTableModel : public QAbstractTableModel` |
| 表格2代理 | 自定义 `ParameterDelegate : public QStyledItemDelegate` |
| Excel 文件 | QXlsx，选择明确支持 Qt 5.12 的版本并固定版本或 commit |
| 自动测试 | Qt Test (`QT += testlib`) |

说明：任务中写的是 `QAbstractItemModel` 和 `QAbstractItemDelegate`，这两个类主要用于定义接口，不能直接满足完整业务需求。实际实现时：

- 从 `QAbstractTableModel` 继承，它本身属于 `QAbstractItemModel` 体系，更适合二维表格。
- 从 `QStyledItemDelegate` 继承，它本身属于 `QAbstractItemDelegate` 体系，并且能保持系统主题样式。

这种实现符合任务要求，同时减少无关代码。

### 2.2 工作区隔离

当前工作区根目录已有 React/Vite Web 项目。本任务不得修改现有 `src/`、`package.json` 等 Web 文件。Qt 工程统一放入新目录：

```text
D:/code/打字web/qt-process-parameter-tool/
```

Qt 的构建产物应放到工程外部的独立 build 目录，例如：

```text
D:/code/打字web/build-qt-process-parameter-tool-Desktop_Qt_5_12_10/
```

不要把 `.pro.user`、`Makefile`、`debug/`、`release/`、`*.obj` 等生成文件提交到版本库。

### 2.3 Excel 方案

Qt 5.12.10 自身没有通用的 `.xlsx` 读写模块。计划采用 **QXlsx 源码依赖**，原因如下：

- 不要求用户安装 Microsoft Excel。
- MinGW 和 MSVC 均可使用。
- 可以与工程一同构建和部署。
- 相比 `QAxObject`，不会被限制在 Windows + MSVC + 已安装 Office 的环境。

执行时先确认所选 QXlsx 版本支持 Qt 5.12 和 qmake，然后锁定版本。不要直接使用只支持 Qt 6 的最新版。若暂时无法引入 QXlsx，允许先完成 JSON 和 CSV 的服务层及界面，但 `.xlsx` 导入导出仍属于最终验收项，不能把 CSV 当成最终替代品。

## 3. 最终交付目标

完成后，用户启动程序应直接看到工艺参数配置窗口，并能完成以下流程：

1. 在“基本参数”页编辑长度、宽度、速度、深度和加工模式。
2. 在“高级参数”页启用刀具补偿、选择冷却方式、拖动进给速度滑块。
3. 在“参数配置表1”中直接编辑、添加、删除和批量导入参数。
4. 在“参数配置表2”中使用自定义模型和代理完成相同操作。
5. 使用工具栏保存、重置、导入和导出配置。
6. 使用“确定”“应用”“取消”控制本次修改是否保存及窗口是否关闭。
7. 程序重启后能恢复最后一次保存的数据。
8. 错误输入或错误文件不会导致崩溃，并会显示清晰的中文提示。

## 4. 建议工程结构

```text
qt-process-parameter-tool/
├─ process-parameter-tool.pro
├─ README.md
├─ src/
│  ├─ main.cpp
│  ├─ mainwindow.h
│  ├─ mainwindow.cpp
│  ├─ mainwindow.ui
│  ├─ data/
│  │  ├─ parametertypes.h
│  │  ├─ parametertablemodel.h
│  │  └─ parametertablemodel.cpp
│  ├─ delegates/
│  │  ├─ parameterdelegate.h
│  │  └─ parameterdelegate.cpp
│  └─ services/
│     ├─ configurationservice.h
│     ├─ configurationservice.cpp
│     ├─ excelservice.h
│     └─ excelservice.cpp
├─ third_party/
│  └─ QXlsx/                 # 固定的兼容版本，或通过明确文档说明获取方式
├─ resources/
│  ├─ resources.qrc
│  └─ icons/
└─ tests/
   ├─ tests.pro
   ├─ tst_parametertablemodel.cpp
   ├─ tst_configurationservice.cpp
   └─ tst_excelservice.cpp
```

如果 QXlsx 的集成方式要求它位于其他目录，可以调整 `third_party`，但必须同步修改 `.pro` 和 `README.md`，保证新环境可以按文档构建。

## 5. 数据设计

### 5.1 表格行数据

在 `parametertypes.h` 中定义普通数据结构，UI、模型、JSON、Excel 均使用同一份语义：

```cpp
struct ParameterRow
{
    QString name;
    QString value;
    QString unit;
    QString description;
};
```

`value` 暂定为 `QString`，因为工艺参数可能既是数字，也可能是枚举或文本。数值范围验证由代理或后续参数定义规则完成，不在数据结构中强制转换。

### 5.2 完整配置数据

定义以下结构，避免保存逻辑直接依赖界面控件：

```cpp
struct BasicParameters
{
    double profileLength;
    double profileWidth;
    int machiningSpeed;
    double machiningDepth;
    QString machiningMode;
};

struct AdvancedParameters
{
    bool toolCompensationEnabled;
    double toolCompensationValue;
    QString coolingMode;
    int feedRate;
};

struct ProcessConfiguration
{
    int schemaVersion;
    BasicParameters basic;
    AdvancedParameters advanced;
    QVector<ParameterRow> table1;
    QVector<ParameterRow> table2;
};
```

所有保存、导入、应用、取消和重置操作都应围绕 `ProcessConfiguration` 工作。建议在 `MainWindow` 中保留：

- `m_savedConfiguration`：最后一次成功保存或应用的快照。
- 当前 UI/模型数据：尚未保存的编辑状态。
- `m_dirty`：当前是否有未保存修改。

### 5.3 JSON 文件格式

内部持久化格式示例：

```json
{
  "schemaVersion": 1,
  "basic": {
    "profileLength": 6000.0,
    "profileWidth": 80.0,
    "machiningSpeed": 1200,
    "machiningDepth": 2.5,
    "machiningMode": "精切"
  },
  "advanced": {
    "toolCompensationEnabled": true,
    "toolCompensationValue": 0.15,
    "coolingMode": "水冷",
    "feedRate": 60
  },
  "table1": [
    {"name": "主轴转速", "value": "8000", "unit": "rpm", "description": "主轴目标转速"}
  ],
  "table2": []
}
```

要求：

- 写文件使用 `QSaveFile`，只有完整写入成功才替换旧文件，防止异常中断损坏配置。
- 文本编码统一为 UTF-8。
- 读取时检查 `schemaVersion`、字段类型和必填字段。
- 未知字段可以忽略，缺失的可选字段使用默认值。
- 解析失败时保留当前配置，不能先清空界面。

默认保存路径使用 `QStandardPaths::AppConfigLocation`。首次运行时若配置不存在，则加载内置默认值。

## 6. UI 详细设计

### 6.1 主窗口

在 Qt Designer 中创建 `QMainWindow`：

- `objectName`：`MainWindow`
- 窗口标题：`工艺参数配置工具`
- 建议最小尺寸：`900 x 600`
- 初始尺寸：`1100 x 720`
- `centralWidget` 使用 `QVBoxLayout`
- 上方放 `QTabWidget`，拉伸因子为 1
- 下方放底部按钮布局
- 主窗口自身添加工具栏和状态栏

工具栏动作：

| objectName | 文本 | 快捷键 | 行为 |
|---|---|---|---|
| `actionSave` | 保存 | `Ctrl+S` | 验证并保存当前完整配置 |
| `actionReset` | 重置 | 无 | 确认后把界面恢复为内置默认值，暂不自动保存 |
| `actionImport` | 导入 | `Ctrl+O` | 导入完整 JSON 配置或 Excel 表格数据 |
| `actionExport` | 导出 | `Ctrl+E` | 导出完整 JSON 配置或 Excel 工作簿 |

状态栏用于显示短消息，例如“配置已保存”“已添加 1 行”“导入失败：文件格式错误”。普通消息显示 3 至 5 秒；严重错误同时使用 `QMessageBox::critical`。

### 6.2 标签页一：基本参数

页面标题：`基本参数`。内部使用 `QGroupBox`，标题为 `基本工艺参数`，组内使用 `QFormLayout`。

| 参数 | objectName | 控件 | 建议限制 | 默认值 |
|---|---|---|---|---|
| 型材长度 | `lengthLineEdit` | `QLineEdit` | `QDoubleValidator(0.01, 1000000.0, 3)` | `6000.000` |
| 型材宽度 | `widthLineEdit` | `QLineEdit` | `QDoubleValidator(0.01, 100000.0, 3)` | `80.000` |
| 加工速度 | `speedSpinBox` | `QSpinBox` | 1 至 100000，后缀可显示 ` mm/min` | `1200` |
| 加工深度 | `depthDoubleSpinBox` | `QDoubleSpinBox` | 0 至 10000，3 位小数，步长 0.1 | `2.500` |
| 加工模式 | `modeComboBox` | `QComboBox` | 精切、粗切、成型 | 精切 |

本页使用一个 1 行 5 列的 `QStandardItemModel` 作为基本参数模型，并使用 `QDataWidgetMapper` 映射五个控件。设置：

```cpp
mapper->setModel(basicModel);
mapper->setSubmitPolicy(QDataWidgetMapper::ManualSubmit);
```

映射要求：

- 第 0 列：型材长度。
- 第 1 列：型材宽度。
- 第 2 列：加工速度。
- 第 3 列：加工深度。
- 第 4 列：加工模式。
- 初始化数据后调用 `toFirst()`。
- “保存”“应用”“确定”前调用 `submit()`。
- “取消”恢复快照后调用 `revert()` 或重新向模型装载快照。

注意 `QLineEdit` 默认映射属性为 `text`，`QSpinBox`/`QDoubleSpinBox` 为 `value`，`QComboBox` 为 `currentIndex`。加工模式在模型中应保存稳定值；若直接映射 `currentIndex`，配置转换层需要明确索引与中文文本的对应关系。更稳妥的做法是为组合框映射 `currentText`，并在加载时检查文本是否存在。

### 6.3 标签页二：高级参数

页面标题：`高级参数`。使用 `QGroupBox`，标题为 `高级参数设置`。组内主布局为 `QVBoxLayout`，每一项可以再用 `QHBoxLayout` 分组。

控件设计：

- 刀具补偿：`toolCompensationCheckBox` + `compensationDoubleSpinBox`。
- 未启用刀具补偿时，补偿值控件禁用，但保留最后一次输入值。
- 补偿值范围建议为 `-1000.000` 至 `1000.000`，3 位小数。
- 冷却方式：`waterCoolingRadioButton`、`airCoolingRadioButton`、`noCoolingRadioButton`，使用 `QButtonGroup` 管理，默认“无冷却”。
- 进给速度曲线：`feedRateSlider`，范围 0 至 100；`feedRateValueLabel` 实时显示 `当前值：60%`。
- 加工路径预览：`previewButton`。基础任务阶段只显示状态栏提示“加工路径预览功能待扩展”，不弹出空白窗口。

信号连接：

```text
toolCompensationCheckBox.toggled
    -> compensationDoubleSpinBox.setEnabled

feedRateSlider.valueChanged
    -> 更新 feedRateValueLabel
    -> 标记配置已修改
```

### 6.4 标签页三：参数配置表1

页面标题：`参数配置表1`。

- `table1View` 使用 `QTableView`。
- 模型为 `QStandardItemModel`。
- 列固定为“参数名称”“参数值”“单位”“描述”。
- 设置整行选择：`SelectRows`。
- 允许双击或按编辑键编辑：`DoubleClicked | EditKeyPressed`。
- “描述”列自动拉伸，其余列设置合理宽度。
- 隐藏垂直表头或显示从 1 开始的行号，二者选一并保持一致。

按钮：

| objectName | 文本 | 行为 |
|---|---|---|
| `addTable1Button` | 添加参数 | 在末尾添加空行，选中新行并开始编辑参数名称 |
| `removeTable1Button` | 删除选中 | 一次删除所有选中的整行，删除前确认 |
| `importTable1Button` | 批量导入 | 选择 `.xlsx` 文件并导入到表1 |

删除多行时必须先收集唯一行号，再按从大到小的顺序删除，避免前面删除后导致后续行号变化。没有选中行时不执行删除，并显示状态提示。

### 6.5 标签页四：参数配置表2

页面标题：`参数配置表2`，界面和操作按钮与表1保持一致，但内部实现不同：

- `table2View` 使用自定义 `ParameterTableModel`。
- `ParameterTableModel` 内部保存 `QVector<ParameterRow>`。
- `ParameterDelegate` 负责创建和提交单元格编辑器。

`ParameterTableModel` 至少实现：

```cpp
int rowCount(const QModelIndex &parent) const override;
int columnCount(const QModelIndex &parent) const override;
QVariant data(const QModelIndex &index, int role) const override;
bool setData(const QModelIndex &index, const QVariant &value, int role) override;
QVariant headerData(int section, Qt::Orientation orientation, int role) const override;
Qt::ItemFlags flags(const QModelIndex &index) const override;
bool insertRows(int row, int count, const QModelIndex &parent) override;
bool removeRows(int row, int count, const QModelIndex &parent) override;
```

批量替换数据时实现 `setRows(const QVector<ParameterRow> &rows)`，并在替换前后正确调用 `beginResetModel()` 和 `endResetModel()`。插入、删除必须严格配对调用 `beginInsertRows/endInsertRows`、`beginRemoveRows/endRemoveRows`。

`ParameterDelegate` 至少实现：

```cpp
QWidget *createEditor(...) const override;
void setEditorData(...) const override;
void setModelData(...) const override;
void updateEditorGeometry(...) const override;
```

第一阶段所有列可使用 `QLineEdit`。参数名称去除首尾空格，不能为空；描述允许为空。若后续获得参数类型元数据，再将“参数值”编辑器扩展为 `QSpinBox`、`QDoubleSpinBox` 或 `QComboBox`。

### 6.6 底部操作区

底部 `QHBoxLayout` 左侧增加伸缩项，按钮靠右排列：

| objectName | 文本 | 行为 |
|---|---|---|
| `okButton` | 确定 | 验证、保存、更新快照，然后关闭窗口 |
| `applyButton` | 应用 | 验证、保存、更新快照，但不关闭窗口 |
| `cancelButton` | 取消 | 恢复最后保存快照并关闭窗口，不写文件 |

由于主窗口是 `QMainWindow` 而不是 `QDialog`，“确定”和“取消”不能调用 `accept()`/`reject()`，应调用 `close()`。为了避免 `closeEvent()` 再次弹出未保存提示，保存或取消成功后先清除 `m_dirty`。

## 7. 核心类职责

### 7.1 `MainWindow`

只负责界面协调，不在槽函数中堆叠文件解析代码。主要方法建议如下：

```cpp
void initializeModels();
void initializeMapper();
void initializeConnections();
void loadInitialConfiguration();

ProcessConfiguration collectConfiguration() const;
void displayConfiguration(const ProcessConfiguration &configuration);
bool validateConfiguration(QStringList *errors) const;
bool saveCurrentConfiguration();
void setDirty(bool dirty);

void addTable1Row();
void removeSelectedTable1Rows();
void addTable2Row();
void removeSelectedTable2Rows();
```

`collectConfiguration()` 只从模型和控件读取数据，不写文件。`displayConfiguration()` 只更新模型和控件，不弹对话框。这样便于测试和复用。

### 7.2 `ConfigurationService`

职责：

- 提供默认配置。
- 把 `ProcessConfiguration` 序列化为 JSON。
- 从 JSON 解析并验证配置。
- 使用 `QSaveFile` 安全保存。
- 返回明确的成功/失败结果和错误文本。

建议接口：

```cpp
class ConfigurationService
{
public:
    static ProcessConfiguration defaultConfiguration();
    static bool saveJson(const QString &filePath,
                         const ProcessConfiguration &configuration,
                         QString *errorMessage);
    static bool loadJson(const QString &filePath,
                         ProcessConfiguration *configuration,
                         QString *errorMessage);
};
```

不要在服务内部直接弹 `QMessageBox`。服务返回错误，界面决定如何展示。

### 7.3 `ExcelService`

职责：

- 使用 QXlsx 读取和写入 `.xlsx`。
- 把 Excel 单元格转换为 `ParameterRow`。
- 检查表头和重复/空白行。
- 以事务式方式导入：文件全部验证成功后才替换模型数据。

工作簿建议包含三个工作表：

| 工作表 | 内容 |
|---|---|
| `基本参数` | 键值对形式保存基本和高级参数 |
| `参数配置表1` | 四列表格 |
| `参数配置表2` | 四列表格 |

表1和表2的第一行表头必须是：

```text
参数名称 | 参数值 | 单位 | 描述
```

导入规则：

- 忽略完全空白的行。
- 参数名称为空而其他列有内容时，报告具体行号并终止导入。
- 单元格无论原始类型是数字还是字符串，最终转换为显示文本。
- 文件无法打开、工作表缺失、表头错误、数据错误时，不修改当前模型。
- 批量导入按钮只导入对应表；工具栏导入可以导入完整工作簿。
- 导入前询问用户是“追加”还是“替换”。若不希望增加额外对话框，基础版本统一采用“替换”，但必须在确认框中明确说明。

## 8. 操作语义与状态管理

### 8.1 保存、应用、确定

统一走同一条内部流程：

```text
提交 QDataWidgetMapper
    -> 收集完整配置
    -> 校验
    -> 写入默认 JSON 文件
    -> 写入成功后更新 m_savedConfiguration
    -> 清除 m_dirty
    -> 显示成功提示
```

只有“确定”在成功后关闭窗口。若验证或写入失败，窗口保持打开，不能清除修改状态。

### 8.2 取消

“取消”表示放弃自最近一次保存/应用后的修改：

```text
displayConfiguration(m_savedConfiguration)
    -> 清除 m_dirty
    -> close()
```

取消不删除磁盘上的已保存配置。

### 8.3 重置

点击重置后弹出确认。用户确认后：

- 将默认配置显示到界面。
- 标记为已修改。
- 不立即写磁盘。
- 用户仍可点击“取消”恢复到重置前最后保存的配置。

### 8.4 关闭窗口

重写 `closeEvent(QCloseEvent *event)`：

- 无未保存修改：直接关闭。
- 有修改：询问“保存”“放弃”“取消关闭”。
- 保存成功后关闭。
- 放弃时恢复与否不影响磁盘，但应清除 `m_dirty` 后关闭。
- 取消关闭时调用 `event->ignore()`。

### 8.5 脏状态来源

下列变化应设置 `m_dirty = true`：

- 基本/高级控件值变化。
- 表格模型的 `dataChanged`。
- 表格模型的 `rowsInserted`、`rowsRemoved`、`modelReset`。
- 成功导入数据。
- 执行重置。

程序加载配置或调用 `displayConfiguration()` 时使用 `QSignalBlocker` 或 `m_loading` 标记，防止初始化被误判为用户修改。

## 9. 输入验证规则

保存和导出前至少执行以下校验：

- 型材长度必须大于 0。
- 型材宽度必须大于 0。
- 加工速度必须大于 0。
- 加工深度必须大于等于 0。
- 加工模式必须是“精切”“粗切”“成型”之一。
- 启用刀具补偿后，补偿值必须在控件规定范围内。
- 冷却方式必须且只能选中一项。
- 两张参数表中的参数名称不能为空。
- 同一张表内参数名称建议不重复；若重复则作为错误提示，避免导入导出后含义不明确。

验证失败时：

1. 不保存、不关闭窗口。
2. 切换到第一个出错控件所在标签页。
3. 将输入焦点放到错误控件或表格单元格。
4. 使用一个消息框集中列出错误，不连续弹出多个消息框。

## 10. 分阶段执行步骤

### 阶段 0：环境预检

执行者需要记录：

- Qt Creator 版本。
- Qt 5.12.10 Kit 使用 MinGW 还是 MSVC，以及编译器位数。
- `qmake -v` 输出是否指向 Qt 5.12.10。
- QXlsx 所选版本和来源。

验收：创建最小 Qt Widgets 程序并成功编译运行，确保不是 Qt 6 Kit。

### 阶段 1：创建独立工程骨架

1. 创建 `qt-process-parameter-tool` 目录。
2. 创建 qmake `.pro` 文件，至少包含 `QT += core gui widgets`、`CONFIG += c++11`。
3. 创建 `main.cpp`、`mainwindow.h/.cpp/.ui`。
4. 设置应用组织名和应用名，供 `QStandardPaths` 使用。
5. 将构建目录设在源码目录之外。

验收：空主窗口可启动，标题和最小尺寸正确，没有改动 Web 项目源码。

### 阶段 2：使用 Qt Designer 完成静态 UI

1. 创建四个标签页。
2. 完成基本参数和高级参数控件。
3. 完成两张表及其按钮。
4. 完成底部按钮区、工具栏、状态栏。
5. 为所有需要在 C++ 访问的控件设置本文档规定的 `objectName`。
6. 为所有布局设置合理边距、间距和拉伸策略。
7. 检查 100%、125%、150% Windows 缩放时是否出现文字截断。

验收：不写业务逻辑时界面结构已完整；缩放窗口后表格扩展，底部按钮位置稳定，无控件重叠。

### 阶段 3：建立数据结构和默认值

1. 编写 `ParameterRow`、`BasicParameters`、`AdvancedParameters`、`ProcessConfiguration`。
2. 添加必要的相等比较函数，方便快照和测试。
3. 编写 `ConfigurationService::defaultConfiguration()`。
4. 给两张表各准备 2 至 3 条有意义的示例参数。

验收：默认配置可独立构造，结构体不依赖任何 QWidget。

### 阶段 4：实现表1和基本参数映射

1. 创建表1 `QStandardItemModel`，设置四列中文表头。
2. 实现表1添加和多行删除。
3. 创建基本参数的 1 行 `QStandardItemModel`。
4. 配置 `QDataWidgetMapper` 和 `ManualSubmit`。
5. 测试控件到模型、模型到控件的双向同步。

验收：基本参数提交后模型值正确；表1可编辑、添加和删除；删除多选行不会错删。

### 阶段 5：实现自定义表2模型和代理

1. 完成 `ParameterTableModel` 的所有必要虚函数。
2. 完成 `ParameterDelegate`。
3. 将表2的按钮连接到模型的插入/删除方法。
4. 正确发出模型信号。
5. 添加模型单元测试。

验收：表2可以连续添加、编辑、删除；空表、首行、末行、多行删除均正常；测试中使用 `QAbstractItemModelTester` 时需注意它在较新 Qt 中才方便提供，Qt 5.12 环境应以 Qt Test 手工检查索引、行数和信号。

### 阶段 6：实现保存、加载与状态管理

1. 完成 JSON 序列化和反序列化。
2. 使用 `QSaveFile` 写入默认配置路径。
3. 首次启动加载默认值，后续启动加载保存值。
4. 实现 `collectConfiguration()` 与 `displayConfiguration()`。
5. 实现保存、应用、确定、取消、重置和关闭确认。
6. 实现 `m_dirty` 状态。

验收：修改后应用，重启程序数据仍存在；取消不会覆盖保存值；损坏 JSON 文件只报告错误，不崩溃也不清空当前数据。

### 阶段 7：实现 Excel 导入导出

1. 集成与 Qt 5.12 兼容的 QXlsx。
2. 实现四列表格的读取和写入。
3. 实现完整工作簿的三个工作表。
4. 连接两页批量导入按钮和工具栏导入/导出动作。
5. 对文件后缀、表头、空名称和读取错误进行验证。
6. 添加临时文件目录下的往返测试：写出 -> 读回 -> 比较数据。

验收：导出的 `.xlsx` 可由常见 Excel 软件打开；再导入后数据与导出前一致；错误表头不会覆盖现有数据。

### 阶段 8：验证、清理和交付

1. 用 Qt 5.12.10 Debug 和 Release 各编译一次。
2. 运行全部 Qt Test。
3. 执行本文档第 11 节手工测试。
4. 检查编译警告并修复本任务引入的警告。
5. 编写 `README.md`，记录构建、QXlsx 依赖、运行和部署步骤。
6. 如需分发，使用对应 Kit 的 `windeployqt` 收集 Qt DLL，并在干净目录验证启动。

验收：源代码、`.ui`、依赖说明、测试和运行说明齐全；不依赖开发者机器上的绝对路径。

## 11. 测试清单

### 11.1 自动测试

`ParameterTableModel`：

- 初始空模型行为正确。
- `rowCount`、`columnCount` 和表头正确。
- 插入 1 行和连续多行后数据可访问。
- `setData` 修改成功并发出 `dataChanged`。
- 删除首行、末行、多行和全部行正确。
- 非法索引、非法列和越界删除返回失败，不崩溃。
- `setRows` 可完整替换数据。

`ConfigurationService`：

- 默认配置满足全部验证条件。
- JSON 保存后可无损读回。
- 中文文本、空描述和小数可正确往返。
- 缺失文件、空文件、非法 JSON、错误字段类型均返回失败和错误信息。
- 写入失败不会破坏原文件。

`ExcelService`：

- 四列数据可写出再读回。
- 中文工作表和中文单元格正确。
- 数字单元格可转换为文本值。
- 空白行会忽略。
- 表头错误、工作表缺失、参数名为空会失败。

### 11.2 手工验收场景

1. 启动：四个标签页、工具栏、状态栏、底部按钮都可见。
2. 基本参数：各种控件可编辑，非法字符无法输入数值字段。
3. 高级参数：复选框控制补偿输入框；滑块标签实时变化；冷却方式只能单选。
4. 表1：添加三行、编辑、选择不连续多行删除，结果正确。
5. 表2：重复执行表1操作，确认自定义模型行为一致。
6. 保存：修改全部四页并保存，重启后数据一致。
7. 应用：保存后窗口不关闭，继续编辑再取消，只丢弃应用后的修改。
8. 确定：保存成功后窗口关闭。
9. 取消：未保存修改不写入磁盘。
10. 重置：界面恢复默认值；取消后又恢复最后保存值。
11. JSON 导入：正确文件成功，错误文件提示明确且现有数据不变。
12. Excel 导入：正确工作簿成功；错误表头和空参数名被拒绝。
13. Excel 导出：文件可打开，三个工作表及中文内容完整。
14. 异常路径：向无写权限目录导出，程序提示失败且不崩溃。
15. 缩放：窗口最小尺寸及 Windows 高 DPI 下无控件遮挡、截断。

## 12. 完成标准

只有同时满足以下条件，任务才算完成：

- Qt 5.12.10 Kit 下可成功编译和运行。
- 四个标签页及任务要求的全部控件存在。
- 表1实际使用 `QStandardItemModel`。
- 基本参数实际使用 `QDataWidgetMapper` 完成双向绑定。
- 表2实际使用自定义 `QAbstractTableModel` 和 `QStyledItemDelegate`。
- 两张表都能添加、编辑、删除和批量导入。
- 保存、重置、导入、导出、确定、应用、取消的行为符合定义。
- JSON 持久化安全可恢复。
- `.xlsx` 导入导出实际可用，而不是只有文件选择框。
- 非法输入和文件错误有中文提示，不导致数据丢失或程序崩溃。
- 自动测试通过，手工测试清单无阻塞问题。
- 项目没有写死开发者电脑的绝对路径。
- 原有 Web 项目源码没有被本任务意外修改。

## 13. AI 执行规则

后续 AI 实现本计划时必须遵守：

1. 开始每个阶段前先阅读现有文件，不重复创建同名类。
2. 每次只完成一个可验证的小阶段，然后立即编译或运行测试。
3. 所有代码必须兼容 Qt 5.12.10 和 C++11，不使用 Qt 6 API 或 C++17 专属语法。
4. 优先使用 Qt 自带类，不引入不必要的第三方库；Excel 仅使用已确定的 QXlsx 依赖。
5. 不在 `MainWindow` 中实现大段 JSON 或 Excel 解析，应放入服务类。
6. 不直接实例化抽象类；使用本文档规定的具体子类。
7. 模型数据变化必须使用正确的 Qt model/view 信号协议。
8. 文件导入先完整解析到临时对象，验证成功后才更新界面。
9. 文件保存使用安全写入方式，失败时保留原文件。
10. 不修改工作区中与 Qt 工程无关的 React/Vite 文件和用户未提交改动。
11. 遇到文档与实际 Qt 5.12 API 不一致时，以 Qt 5.12.10 可编译为准，并在 `README.md` 记录调整原因。
12. 每个阶段结束时报告：修改文件、已实现行为、执行命令、测试结果、遗留问题。

## 14. 暂不纳入基础实现的扩展项

以下功能只在基础任务全部通过后再做，避免扩大第一版范围：

- 基于 OCCT 的 3D 加工路径实时预览。
- 参数模板库和场景快速切换。
- 完整撤销/重做及历史版本管理。
- 根据参数元数据动态选择不同编辑器。
- 数据库、云同步或多人协作。

“加工路径预览”按钮在基础版保留，但只给出待扩展提示。不要为了展示按钮而创建无内容的预览窗口。
