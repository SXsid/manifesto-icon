import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'child_process';

// Helper to read PNG dimensions directly from PNG binary headers
function getPngDimensions(filePath) {
  const buffer = fs.readFileSync(filePath);
  // PNG signature is 8 bytes.
  // Next 4 bytes: length of IHDR chunk.
  // Next 4 bytes: 'IHDR' ascii code.
  // Next 4 bytes: Width (32-bit big-endian integer).
  // Next 4 bytes: Height (32-bit big-endian integer).
  const width = buffer.readInt32BE(16);
  const height = buffer.readInt32BE(20);
  return { width, height };
}

test('Icon Generator CLI Integration Test', async (t) => {
  const testDir = path.resolve('./test_output_dir');
  const testInput = path.resolve('./test_input_image.png');

  // Ensure clean start state
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
  if (fs.existsSync(testInput)) {
    fs.unlinkSync(testInput);
  }

  // 1. Generate a test source image using ffmpeg
  try {
    execSync(`ffmpeg -y -f lavfi -i testsrc=size=512x512:duration=1 -vframes 1 "${testInput}"`, { stdio: 'ignore' });
  } catch (error) {
    assert.fail('Failed to generate test image using ffmpeg. Is ffmpeg installed?');
  }

  assert.ok(fs.existsSync(testInput), 'Test input image was successfully created.');

  // 2. Run the CLI tool with arguments
  try {
    execSync(`node index.js "${testInput}" "${testDir}"`, { stdio: 'inherit' });
  } catch (error) {
    assert.fail(`CLI tool crashed with error: ${error.message}`);
  }

  // 3. Verify files and sizes
  const expectedSizes = [16, 32, 48, 128];
  for (const size of expectedSizes) {
    const filePath = path.join(testDir, `icon${size}.png`);
    assert.ok(fs.existsSync(filePath), `icon${size}.png should exist in output folder.`);

    const { width, height } = getPngDimensions(filePath);
    assert.strictEqual(width, size, `icon${size}.png width should be exactly ${size}px`);
    assert.strictEqual(height, size, `icon${size}.png height should be exactly ${size}px`);
  }

  // Clean up test files
  fs.rmSync(testDir, { recursive: true, force: true });
  fs.unlinkSync(testInput);
});
