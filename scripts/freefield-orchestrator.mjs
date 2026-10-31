/**
 * Freefield AI Studio Orchestrator for MIRA Atlas
 * Automates batch and on-demand media generation (images, depth-maps, remove-bg, video)
 * using the local Freefield AI studio on port 3010.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const FREEFIELD_URL = process.env.FREEFIELD_URL || 'http://127.0.0.1:3010';
const OUT_DIR = path.resolve(ROOT, 'frontend/public/assets/events');

export async function checkFreefieldHealth() {
  try {
    const res = await fetch(`${FREEFIELD_URL}/api/gpu?device=1`);
    if (!res.ok) return { online: false, error: res.statusText };
    const data = await res.json();
    return { online: true, ...data };
  } catch (err) {
    return { online: false, error: err.message };
  }
}

/**
 * Generate historical illustration with Z-Image Turbo
 */
export async function generateEventIllustration(eventId, prompt, options = {}) {
  const width = options.width || 1024;
  const height = options.height || 1024;
  const steps = options.steps || 16;

  console.log(`[Freefield] Submitting generation for ${eventId}...`);
  console.log(`[Freefield] Prompt: "${prompt.slice(0, 80)}..."`);

  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('width', String(width));
  formData.append('height', String(height));
  formData.append('steps', String(steps));

  const runRes = await fetch(`${FREEFIELD_URL}/api/apps/z-image/run`, {
    method: 'POST',
    body: formData,
  });

  if (!runRes.ok) {
    throw new Error(`Freefield run failed: ${runRes.status} ${runRes.statusText}`);
  }

  const job = await runRes.json();
  const historyId = job.id;
  console.log(`[Freefield] Job ID: ${historyId}. Waiting for GPU completion...`);

  let attempts = 0;
  while (attempts < 120) {
    await new Promise((r) => setTimeout(r, 2000));
    const statusRes = await fetch(`${FREEFIELD_URL}/api/history/${historyId}`);
    if (statusRes.ok) {
      const statusData = await statusRes.json();
      if (statusData.status === 'succeeded' || statusData.files?.length > 0) {
        const filename = statusData.files[0];
        const fileUrl = `${FREEFIELD_URL}/api/history/${historyId}/files/${filename}`;
        
        // Download and save locally into MIRA assets
        fs.mkdirSync(OUT_DIR, { recursive: true });
        const localPath = path.join(OUT_DIR, `${eventId}.png`);
        
        const fileRes = await fetch(fileUrl);
        const arrayBuf = await fileRes.arrayBuffer();
        fs.writeFileSync(localPath, Buffer.from(arrayBuf));
        
        console.log(`[Freefield] ✓ Saved to ${localPath}`);
        return {
          success: true,
          localPath: `/assets/events/${eventId}.png`,
          historyId,
        };
      } else if (statusData.status === 'failed') {
        throw new Error('Image generation job failed on GPU');
      }
    }
    attempts++;
  }
  throw new Error('Generation timed out after 4 minutes');
}

// CLI usage if executed directly
if (process.argv[1] === __filename) {
  const health = await checkFreefieldHealth();
  console.log('Freefield Health Status:', JSON.stringify(health, null, 2));
}
