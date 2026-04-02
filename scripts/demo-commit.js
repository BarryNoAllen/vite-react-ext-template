#!/usr/bin/env node

console.log('演示 npm run commit 的效果：\n');

console.log('开始提交代码...\n');

console.log('请选择提交类型：');
console.log('  1. feat       - 新功能');
console.log('  2. fix        - 修复bug');
console.log('  3. docs       - 文档更新');
console.log('  4. style      - 代码格式调整');
console.log('  5. refactor   - 重构');
console.log('  6. perf       - 性能优化');
console.log('  7. test       - 测试相关');
console.log('  8. chore      - 构建/工具链相关');
console.log('  9. revert     - 回滚');

console.log('\n请输入选项编号：1');

console.log('\n请输入任务ID（可选，直接回车跳过）：12345');

console.log('\n请输入提交信息：实现快应用查询工具的权限状态展示功能');

console.log('\n生成的提交信息：');
console.log('─'.repeat(50));
console.log('feat: 实现快应用查询工具的权限状态展示功能');
console.log('');
console.log('关联任务: #12345');
console.log('─'.repeat(50));

console.log('\n将要执行的命令：');
console.log('─'.repeat(50));
console.log('git add .');
console.log('git commit -m "feat: 实现快应用查询工具的权限状态展示功能\\n\\n关联任务: #12345"');
console.log('─'.repeat(50));

console.log('\n【断点】请检查以上信息，按回车继续执行，或按 Ctrl+C 取消...');

console.log('\n确认提交？(y/n): y');

console.log('\n✓ 已暂存所有文件');
console.log('✓ 已创建提交');
console.log('\n提交成功！');
