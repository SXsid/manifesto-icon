#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

const execPromise = promisify(exec);

// ANSI terminal colors for pretty output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  bold: '\x1b[1m',
};

function printBanner() {
  console.log(`\n${colors.cyan}${colors.bold}Manifesto Icon Generator${colors.reset}`);
  console.log(`Generate standard manifest icons using ffmpeg with zero dependencies.\n`);
}

function printHelp() {
  console.log(`${colors.bold}Usage:${colors.reset}`);
  console.log(`  npx @shekharsid/manifesto-icon [input-image] [output-directory]\n`);
  console.log(`${colors.bold}Options:${colors.reset}`);
  console.log(`  -h, --help    Show this help message\n`);
  console.log(`${colors.bold}Examples:${colors.reset}`);
  console.log(`  npx @shekharsid/manifesto-icon`);
  console.log(`  npx @shekharsid/manifesto-icon logo.png`);
  console.log(`  npx @shekharsid/manifesto-icon logo.png ./icons\n`);
}

// Check if ffmpeg is available on the system
async function checkFFmpeg() {
  try {
    await execPromise('ffmpeg -version');
    return true;
  } catch (error) {
    return false;
  }
}

// Sanitize and resolve input/output paths
function resolvePath(p) {
  let cleaned = p.trim();

  // Strip leading/trailing quotes (frequent with drag-and-drop)
  if ((cleaned.startsWith("'") && cleaned.endsWith("'")) ||
      (cleaned.startsWith('"') && cleaned.endsWith('"'))) {
    cleaned = cleaned.slice(1, -1);
  }

  // Handle tilde home directory expansion
  if (cleaned.startsWith('~')) {
    cleaned = path.join(os.homedir(), cleaned.slice(1));
  }

  return path.resolve(cleaned);
}

async function run() {
  let inputArg = process.argv[2];
  let outputArg = process.argv[3];

  if (inputArg === '--help' || inputArg === '-h') {
    printHelp();
    process.exit(0);
  }

  printBanner();

  const ffmpegInstalled = await checkFFmpeg();
  if (!ffmpegInstalled) {
    console.error(`\n${colors.red}${colors.bold}Error: ffmpeg is not installed or not in your system PATH.${colors.reset}\n`);
    console.error(`This tool requires ${colors.bold}ffmpeg${colors.reset} to resize your images.\n`);
    console.error(`${colors.bold}How to install ffmpeg on your system:${colors.reset}`);
    
    if (process.platform === 'darwin') {
      console.error(`  Run: ${colors.cyan}brew install ffmpeg${colors.reset}`);
    } else if (process.platform === 'win32') {
      console.error(`  Run: ${colors.cyan}winget install Gyan.FFmpeg${colors.reset}`);
      console.error(`  Or download from: https://ffmpeg.org/download.html`);
    } else {
      console.error(`  Ubuntu/Debian: ${colors.cyan}sudo apt update && sudo apt install ffmpeg${colors.reset}`);
      console.error(`  Fedora/RHEL:   ${colors.cyan}sudo dnf install ffmpeg${colors.reset}`);
      console.error(`  Arch Linux:    ${colors.cyan}sudo pacman -S ffmpeg${colors.reset}`);
    }
    console.error(`\nPlease install ffmpeg and try again.\n`);
    process.exit(1);
  }

  let resolvedInputPath = '';
  let resolvedOutputPath = '';

  // Interactive prompting if arguments are not provided
  if (!inputArg) {
    const rl = readline.createInterface({ input, output });
    try {
      const answer = await rl.question(`${colors.bold}Enter path to the source image:${colors.reset} `);
      if (!answer.trim()) {
        console.error(`${colors.red}Error: Input path cannot be empty.${colors.reset}`);
        process.exit(1);
      }
      resolvedInputPath = resolvePath(answer);
    } finally {
      rl.close();
    }
  } else {
    resolvedInputPath = resolvePath(inputArg);
  }

  // Check if source image exists
  if (!fs.existsSync(resolvedInputPath)) {
    console.error(`${colors.red}Error: Input file does not exist at "${resolvedInputPath}"${colors.reset}`);
    process.exit(1);
  }

  if (!outputArg) {
    const rl = readline.createInterface({ input, output });
    try {
      const answer = await rl.question(`${colors.bold}Enter output directory (default: ./icons):${colors.reset} `);
      const outputDir = answer.trim() || './icons';
      resolvedOutputPath = resolvePath(outputDir);
    } finally {
      rl.close();
    }
  } else {
    resolvedOutputPath = resolvePath(outputArg);
  }

  // Ensure output directory exists
  try {
    fs.mkdirSync(resolvedOutputPath, { recursive: true });
  } catch (err) {
    console.error(`${colors.red}Error: Could not create output directory at "${resolvedOutputPath}": ${err.message}${colors.reset}`);
    process.exit(1);
  }

  const sizes = [
    { size: 16, name: 'icon16.png' },
    { size: 32, name: 'icon32.png' },
    { size: 48, name: 'icon48.png' },
    { size: 128, name: 'icon128.png' }
  ];

  console.log(`\nGenerating icons in: ${colors.cyan}${resolvedOutputPath}${colors.reset}\n`);

  for (const item of sizes) {
    const targetFile = path.join(resolvedOutputPath, item.name);
    try {
      // Use lanczos algorithm for high quality icon scaling
      const cmd = `ffmpeg -y -i "${resolvedInputPath}" -vf "scale=${item.size}:${item.size}:flags=lanczos" "${targetFile}"`;
      await execPromise(cmd);
      console.log(`  ${colors.green}✔${colors.reset} Generated ${item.size}x${item.size} -> ${colors.bold}${item.name}${colors.reset}`);
    } catch (err) {
      console.error(`  ${colors.red}✘${colors.reset} Failed to generate ${item.size}x${item.size} icon: ${err.message}`);
    }
  }

  console.log(`\n${colors.green}${colors.bold}Done!${colors.reset} All icons successfully generated.\n`);
}

run().catch(err => {
  console.error(`${colors.red}An unexpected error occurred:${colors.reset}`, err);
  process.exit(1);
});
