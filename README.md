# Manifesto Icon Generator 🚀

<!--toc:start-->
* [Manifesto Icon Generator 🚀](#manifesto-icon-generator-🚀)
  * [Why `ffmpeg`?](#why-ffmpeg)
  * [System Requirements](#system-requirements)
    * [Installation Instructions:](#installation-instructions)
  * [Usage](#usage)
    * [1. Interactive Mode](#1-interactive-mode)
    * [2. Direct Command Line Mode](#2-direct-command-line-mode)
    * [3. Help Options](#3-help-options)
  * [License](#license)
<!--toc:end-->

A lightweight, zero-dependency Node.js CLI tool to generate the standard set of manifest icons from a single source image using `ffmpeg`.

Generates:

* `icon16.png` (16x16)
* `icon32.png` (32x32)
* `icon48.png` (48x48)
* `icon128.png` (128x128)

---

## Why `ffmpeg`?

Instead of using heavy npm image libraries (like `sharp` or `jimp`) which compile native binaries or add megabytes of dependencies, this tool uses `ffmpeg` directly.

* **Super Fast Execution:** Running the tool via `npx` takes less than a second to download since the package size is under 5KB.
* **High Quality Resizing:** Uses the `lanczos` scaling algorithm for sharp and clean icons.
* **Zero Runtime Dependencies:** No bloated `node_modules`.

---

## System Requirements

The tool requires **`ffmpeg`** to be installed on your system.

### Installation Instructions

* **macOS:**

  ```bash
  brew install ffmpeg
  ```

* **Linux (Ubuntu/Debian):**

  ```bash
  sudo apt update && sudo apt install ffmpeg
  ```

* **Windows (via winget):**

  ```cmd
  winget install Gyan.FFmpeg
  ```

  *(Or download from the [FFmpeg Official Website](https://ffmpeg.org/download.html) and add it to your system PATH)*

---

## Usage

You do not need to install the tool; you can run it directly using `npx`.

### 1. Interactive Mode

Run the command, and it will prompt you for the input image and output directory:

```bash
npx @shekharsid/manifesto-icon
```

### 2. Direct Command Line Mode

Pass the input file and output directory as arguments:

```bash
npx @shekharsid/manifesto-icon <path-to-source-image> [output-directory]
```

*Example:*

```bash
npx @shekharsid/manifesto-icon ~/Desktop/logo.png ./icons
```

### 3. Help Options

To view usage details and examples:

```bash
npx @shekharsid/manifesto-icon --help
```

## License

MIT
