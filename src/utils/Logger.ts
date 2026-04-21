/**
 * 增强型日志工具类
 * 解决快应用 console.log 截断、对象折叠难读的问题
 */
class PrettyLog {
  // 配置项
  static config = {
    maxLength: 800, // 单行最大字符数，超过则分段（快应用建议设小一点，如 500-800）
    indent: 2, // JSON 缩进空格数
    theme: {
      // 主题色配置
      header:
        'background: #333; color: #fff; padding: 2px 6px; border-radius: 4px; font-weight: bold;',
      info: 'color: #1890ff;', // 蓝色
      success: 'color: #52c41a;', // 绿色
      warning: 'color: #faad14;', // 橙色
      error: 'color: #ff4d4f;', // 红色
      border: 'color: #999;', // 边框颜色
    },
  };

  /**
   * 核心方法：格式化数据
   * 将对象/数组转换为带缩进的字符串，基本类型直接返回
   */
  static _formatData(data: unknown): string {
    if (typeof data === 'object' && data !== null) {
      try {
        // 使用 JSON.stringify 进行格式化，第三个参数是缩进空格
        return JSON.stringify(data, null, this.config.indent);
      } catch {
        return '[Object Circular Reference]'; // 处理循环引用
      }
    }
    return String(data);
  }

  /**
   * 核心方法：分段打印长文本
   * @param text - 要打印的文本
   * @param style - 样式
   */
  static _printSegments(text: string, style: string = ''): void {
    const len = text.length;
    const maxLen = this.config.maxLength;

    if (len <= maxLen) {
      // 内容短，直接打印
      console.log(style ? `%c${text}` : text, style);
    } else {
      // 内容长，分段打印
      console.log(`%c[分段日志开始，共 ${len} 字符]`, this.config.theme.border);

      let start = 0;
      let partIndex = 1;

      while (start < len) {
        const end = start + maxLen;
        const segment = text.substring(start, end);
        // 加上行号前缀，方便查看顺序
        const prefix = `[${partIndex}] `;
        console.log(style ? `%c${prefix}${segment}` : prefix + segment, style);

        start = end;
        partIndex++;
      }

      console.log(`%c[分段日志结束]`, this.config.theme.border);
    }
  }

  // --- 对外暴露的方法 ---

  /**
   * 普通日志 (带标题)
   */
  static log(title: string, ...args: unknown[]): void {
    const header = `📢 ${title || 'Log'}`;
    console.log(`%c${header}`, this.config.theme.header);

    args.forEach(arg => {
      const formatted = this._formatData(arg);
      // 如果是对象转出来的字符串，用默认样式；如果是普通文本，用 info 样式
      const style = typeof arg === 'object' ? '' : this.config.theme.info;
      this._printSegments(formatted, style);
    });
  }

  /**
   * 成功日志
   */
  static success(title: string, ...args: unknown[]): void {
    const header = `✅ ${title || 'Success'}`;
    console.log(`%c${header}`, this.config.theme.header);
    args.forEach(arg => {
      const formatted = this._formatData(arg);
      this._printSegments(formatted, this.config.theme.success);
    });
  }

  /**
   * 错误日志
   */
  static error(title: string, ...args: unknown[]): void {
    const header = `❌ ${title || 'Error'}`;
    console.log(`%c${header}`, this.config.theme.header);
    args.forEach(arg => {
      const formatted = this._formatData(arg);
      this._printSegments(formatted, this.config.theme.error);
    });
  }

  /**
   * 专门打印对象/数组 (JSON 视图)
   * 自动忽略短文本的分段逻辑，专注于结构展示
   */
  static json(title: string, data: unknown): void {
    const header = `📦 ${title || 'JSON'}`;
    console.log(`%c${header}`, this.config.theme.header);

    const formatted = this._formatData(data);
    // JSON 数据通常比较长，强制分段，但保持格式
    this._printSegments(formatted);
  }
}

// 导出，方便在快应用中引用
export default PrettyLog;
