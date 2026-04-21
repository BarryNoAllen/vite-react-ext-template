#!/usr/bin/env node

import { createInterface } from 'readline';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const commitTypes = [
  { value: 'feat', description: '新功能' },
  { value: 'fix', description: '修复bug' },
  { value: 'docs', description: '文档更新' },
  { value: 'style', description: '代码格式调整' },
  { value: 'refactor', description: '重构' },
  { value: 'perf', description: '性能优化' },
  { value: 'test', description: '测试相关' },
  { value: 'chore', description: '构建/工具链相关' },
  { value: 'revert', description: '回滚' },
];

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, answer => {
      resolve(answer);
    });
  });
}

function displayMenu() {
  console.log('\n请选择提交类型：');
  commitTypes.forEach((type, index) => {
    console.log(`  ${index + 1}. ${type.value.padEnd(10)} - ${type.description}`);
  });
}

async function selectCommitType() {
  displayMenu();
  const answer = await question('\n请输入选项编号：');
  const index = parseInt(answer) - 1;

  if (index >= 0 && index < commitTypes.length) {
    return commitTypes[index].value;
  }

  console.log('无效的选项，默认使用 feat');
  return 'feat';
}

async function getTaskId() {
  const answer = await question('请输入任务ID（可选，直接回车跳过）：');
  return answer.trim();
}

async function getCommitMessage() {
  const answer = await question('请输入提交信息：');
  const message = answer.trim();

  if (!message) {
    console.log('提交信息不能为空');
    return getCommitMessage();
  }

  return message;
}

async function generateCommitMessage() {
  const type = await selectCommitType();
  const taskId = await getTaskId();
  const message = await getCommitMessage();

  let commitMessage = `${type}: ${message}`;

  if (taskId) {
    commitMessage += `\n\n关联任务: #${taskId}`;
  }

  return commitMessage;
}

async function commit() {
  try {
    console.log('\n开始提交代码...\n');

    const commitMessage = await generateCommitMessage();

    console.log('\n生成的提交信息：');
    console.log('─'.repeat(50));
    console.log(commitMessage);
    console.log('─'.repeat(50));

    console.log('\n将要执行的命令：');
    console.log('─'.repeat(50));
    console.log('git add .');
    console.log(`git commit -m "${commitMessage.replace(/\n/g, '\\n')}"`);
    console.log('─'.repeat(50));

    console.log('\n【断点】请检查以上信息，按回车继续执行，或按 Ctrl+C 取消...');
    await question('');

    const confirm = await question('\n确认提交？(y/n): ');

    if (confirm.toLowerCase() !== 'y') {
      console.log('已取消提交');
      rl.close();
      process.exit(0);
    }

    await execAsync(`git add .`);
    console.log('✓ 已暂存所有文件');

    await execAsync(`git commit -m "${commitMessage.replace(/\n/g, '\\n')}"`);
    console.log('✓ 已创建提交');

    console.log('\n提交成功！');
  } catch (error) {
    console.error('提交失败：', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

commit();
