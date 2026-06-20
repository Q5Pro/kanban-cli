#!/usr/bin/env node
/**
 * Kanban CLI
 * ===========
 * Terminalde çalışan basit bir Kanban görev panosu. Görevler bir JSON
 * dosyasında saklanır (varsayılan: mevcut klasördeki .kanban.json),
 * böylece her proje kendi panosuna sahip olabilir.
 *
 * Kullanım:
 *   kanban add "Yeni özellik geliştir"          # Todo'ya görev ekle
 *   kanban add "Hata düzelt" --col doing         # Belirli kolona ekle
 *   kanban list                                   # Tüm panoyu göster
 *   kanban move 3 doing                           # 3 numaralı görevi 'doing'e taşı
 *   kanban move 3 done
 *   kanban remove 3                               # Görevi sil
 *   kanban clear done                             # 'done' kolonunu boşalt
 */

import fs from "fs";
import path from "path";
import chalk from "chalk";
import boxen from "boxen";

const BOARD_FILE = path.join(process.cwd(), ".kanban.json");
const COLUMNS = ["todo", "doing", "done"];
const COLUMN_LABELS = { todo: "📋 TODO", doing: "🔨 DOING", done: "✅ DONE" };
const COLUMN_COLORS = { todo: chalk.yellow, doing: chalk.cyan, done: chalk.green };

function loadBoard() {
  if (!fs.existsSync(BOARD_FILE)) {
    return { todo: [], doing: [], done: [], nextId: 1 };
  }
  try {
    const raw = fs.readFileSync(BOARD_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error(chalk.red("Pano dosyası okunamadı, bozuk olabilir:"), err.message);
    process.exit(1);
  }
}

function saveBoard(board) {
  fs.writeFileSync(BOARD_FILE, JSON.stringify(board, null, 2), "utf-8");
}

function addTask(board, title, column) {
  if (!COLUMNS.includes(column)) {
    console.error(chalk.red(`Geçersiz kolon: '${column}'. Geçerli kolonlar: ${COLUMNS.join(", ")}`));
    process.exit(1);
  }
  const task = { id: board.nextId, title, createdAt: new Date().toISOString() };
  board[column].push(task);
  board.nextId += 1;
  saveBoard(board);
  console.log(chalk.green(`✓ Görev #${task.id} eklendi: "${title}" -> ${COLUMN_LABELS[column]}`));
}

function findTask(board, id) {
  for (const col of COLUMNS) {
    const index = board[col].findIndex((t) => t.id === id);
    if (index !== -1) {
      return { column: col, index, task: board[col][index] };
    }
  }
  return null;
}

function moveTask(board, id, targetColumn) {
  if (!COLUMNS.includes(targetColumn)) {
    console.error(chalk.red(`Geçersiz kolon: '${targetColumn}'. Geçerli kolonlar: ${COLUMNS.join(", ")}`));
    process.exit(1);
  }

  const found = findTask(board, id);
  if (!found) {
    console.error(chalk.red(`Görev #${id} bulunamadı.`));
    process.exit(1);
  }

  const { column, index, task } = found;
  board[column].splice(index, 1);
  board[targetColumn].push(task);
  saveBoard(board);
  console.log(chalk.green(`✓ Görev #${id} taşındı: ${COLUMN_LABELS[column]} -> ${COLUMN_LABELS[targetColumn]}`));
}

function removeTask(board, id) {
  const found = findTask(board, id);
  if (!found) {
    console.error(chalk.red(`Görev #${id} bulunamadı.`));
    process.exit(1);
  }
  const { column, index, task } = found;
  board[column].splice(index, 1);
  saveBoard(board);
  console.log(chalk.green(`✓ Görev #${id} silindi: "${task.title}"`));
}

function clearColumn(board, column) {
  if (!COLUMNS.includes(column)) {
    console.error(chalk.red(`Geçersiz kolon: '${column}'`));
    process.exit(1);
  }
  const count = board[column].length;
  board[column] = [];
  saveBoard(board);
  console.log(chalk.green(`✓ ${COLUMN_LABELS[column]} kolonundaki ${count} görev temizlendi.`));
}

function listBoard(board) {
  console.log(chalk.bold("\n📌 Kanban Panosu\n"));

  const maxRows = Math.max(...COLUMNS.map((c) => board[c].length), 1);
  const colWidth = 28;

  // Başlıklar
  let header = "";
  for (const col of COLUMNS) {
    const label = COLUMN_COLORS[col](COLUMN_LABELS[col].padEnd(colWidth));
    header += label;
  }
  console.log(header);
  console.log(COLUMNS.map(() => "-".repeat(colWidth - 1) + " ").join(""));

  for (let i = 0; i < maxRows; i++) {
    let row = "";
    for (const col of COLUMNS) {
      const task = board[col][i];
      if (task) {
        const text = `#${task.id} ${task.title}`;
        const truncated = text.length > colWidth - 3 ? text.slice(0, colWidth - 6) + "..." : text;
        row += truncated.padEnd(colWidth);
      } else {
        row += "".padEnd(colWidth);
      }
    }
    console.log(row);
  }

  const counts = COLUMNS.map((c) => `${COLUMN_LABELS[c]}: ${board[c].length}`).join("  |  ");
  console.log(chalk.dim(`\n${counts}\n`));
}

function printHelp() {
  console.log(boxen(
    `${chalk.bold("Kanban CLI")} — terminal görev panosu\n\n` +
    `${chalk.cyan("kanban add")} "<görev>" [--col todo|doing|done]\n` +
    `${chalk.cyan("kanban list")}\n` +
    `${chalk.cyan("kanban move")} <id> <todo|doing|done>\n` +
    `${chalk.cyan("kanban remove")} <id>\n` +
    `${chalk.cyan("kanban clear")} <todo|doing|done>`,
    { padding: 1, borderColor: "cyan", borderStyle: "round" }
  ));
}

function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const board = loadBoard();

  switch (command) {
    case "add": {
      const colFlagIndex = args.indexOf("--col");
      const column = colFlagIndex !== -1 ? args[colFlagIndex + 1] : "todo";
      const titleParts = colFlagIndex !== -1
        ? args.slice(1, colFlagIndex)
        : args.slice(1);
      const title = titleParts.join(" ");

      if (!title) {
        console.error(chalk.red("Hata: Görev başlığı belirtmelisiniz."));
        process.exit(1);
      }
      addTask(board, title, column);
      break;
    }
    case "list":
      listBoard(board);
      break;
    case "move": {
      const id = parseInt(args[1], 10);
      const column = args[2];
      if (isNaN(id) || !column) {
        console.error(chalk.red("Kullanım: kanban move <id> <todo|doing|done>"));
        process.exit(1);
      }
      moveTask(board, id, column);
      break;
    }
    case "remove": {
      const id = parseInt(args[1], 10);
      if (isNaN(id)) {
        console.error(chalk.red("Kullanım: kanban remove <id>"));
        process.exit(1);
      }
      removeTask(board, id);
      break;
    }
    case "clear": {
      const column = args[1];
      if (!column) {
        console.error(chalk.red("Kullanım: kanban clear <todo|doing|done>"));
        process.exit(1);
      }
      clearColumn(board, column);
      break;
    }
    default:
      printHelp();
  }
}

main();
