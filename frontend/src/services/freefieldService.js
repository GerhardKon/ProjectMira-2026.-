/**
 * Freefield AI Studio Service for MIRA
 * Connects the MIRA frontend directly to the local Freefield AI studio on port 3010.
 */

const FREEFIELD_BASE_URL = 'http://127.0.0.1:3010';

export async function checkFreefieldStatus() {
  try {
    const res = await fetch(`${FREEFIELD_BASE_URL}/api/gpu?device=1`);
    if (!res.ok) return { online: false, error: res.statusText };
    const data = await res.json();
    return { online: true, ...data };
  } catch (err) {
    return { online: false, error: err.message };
  }
}

export async function generateHistoricalImage(prompt, width = 1024, height = 1024) {
  try {
    const formData = new FormData();
    formData.append('prompt', prompt);
    formData.append('width', String(width));
    formData.append('height', String(height));
    formData.append('steps', '16');

    // Submit generation job
    const runRes = await fetch(`${FREEFIELD_BASE_URL}/api/apps/z-image/run`, {
      method: 'POST',
      body: formData,
    });

    if (!runRes.ok) {
      throw new Error(`Freefield run failed: ${runRes.statusText}`);
    }

    const job = await runRes.json();
    const historyId = job.id;

    // Poll until complete
    let attempts = 0;
    while (attempts < 60) {
      await new Promise((r) => setTimeout(r, 2000));
      const statusRes = await fetch(`${FREEFIELD_BASE_URL}/api/history/${historyId}`);
      if (statusRes.ok) {
        const statusData = await statusRes.json();
        if (statusData.status === 'succeeded' || statusData.files?.length > 0) {
          const filename = statusData.files[0];
          return {
            success: true,
            imageUrl: `${FREEFIELD_BASE_URL}/api/history/${historyId}/files/${filename}`,
            historyId,
          };
        } else if (statusData.status === 'failed') {
          throw new Error('Image generation job failed');
        }
      }
      attempts++;
    }
    throw new Error('Generation timed out');
  } catch (error) {
    console.error('[Freefield Service Error]:', error);
    return { success: false, error: error.message };
  }
}
