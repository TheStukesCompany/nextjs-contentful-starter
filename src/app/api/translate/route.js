import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { translate } from 'open-google-translator';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';

const execPromise = promisify(exec);

async function parseAndTranslateSRT(srtContent, targetLang) {
    const blocks = srtContent.trim().split(/\n\s*\n/);
    const translatedBlocks = [];

    for (const block of blocks) {
        const lines = block.split('\n');
        if (lines.length < 3) {
            translatedBlocks.push(block);
            continue;
        }

        const textLines = lines.slice(2);
        const textToTranslate = textLines.join('\n');

        try {
            const translationResult = await translate(textToTranslate, {
                to: targetLang,
            });
            const translatedText = translationResult.text;
            const newBlock = [lines[0], lines[1], translatedText].join('\n');
            translatedBlocks.push(newBlock);
        } catch (error) {
            console.error('Translation error:', error);
            // If translation fails, use the original text
            translatedBlocks.push(block);
        }
    }

    return translatedBlocks.join('\n\n');
}


export async function POST(request) {
  const formData = await request.formData();
  const file = formData.get('video-file');
  const language = formData.get('language');

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
  }
  if (!language) {
    return NextResponse.json({ error: 'No language selected' }, { status: 400 });
  }

  const tempDir = '/tmp';
  const inputPath = path.join(tempDir, file.name);
  const outputPath = path.join(tempDir, `${file.name}.srt`);

  try {
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(inputPath, fileBuffer);

    const command = `"${ffmpegPath.path}" -y -i "${inputPath}" -map 0:s:0 "${outputPath}"`;

    try {
      await execPromise(command);
    } catch (error) {
        console.error('ffmpeg execution error:', error);
        if (error.stderr && error.stderr.includes('Subtitle stream not found')) {
            return NextResponse.json({ error: 'No subtitles found in the video.' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to extract subtitles.', details: error.stderr }, { status: 500 });
    }

    const subtitleContent = await fs.readFile(outputPath, 'utf-8');

    const translatedSrt = await parseAndTranslateSRT(subtitleContent, language);

    return NextResponse.json({ subtitle: translatedSrt });

  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'An error occurred while processing the file.' }, { status: 500 });
  } finally {
    try {
      await fs.unlink(inputPath);
      await fs.unlink(outputPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.error('Error cleaning up temporary files:', error);
      }
    }
  }
}
