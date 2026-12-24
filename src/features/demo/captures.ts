import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/**
 * Captures de paiement de la démonstration, rangées dans le dossier temporaire du
 * serveur : l'équipe les voit sur son écran de validation. Le back les stockera.
 * Serveur uniquement (Server Action, Route Handler).
 */

const DIR = path.join(tmpdir(), "ideaxion-demo-captures");
const EXTENSIONS: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const SAFE_ID = /^[a-z0-9_-]{1,64}$/;

function fileFor(id: string, extension: string): string {
  return path.join(DIR, `${id}.${extension}`);
}

/** Range la capture d'un paiement (remplace la précédente). `false` si elle n'a pas pu l'être. */
export async function saveCapture(id: string, file: File): Promise<boolean> {
  const extension = EXTENSIONS[file.type];
  if (!SAFE_ID.test(id) || !extension) return false;
  try {
    await mkdir(DIR, { recursive: true });
    for (const other of Object.values(EXTENSIONS)) {
      if (other !== extension) await unlink(fileFor(id, other)).catch(() => undefined);
    }
    await writeFile(fileFor(id, extension), Buffer.from(await file.arrayBuffer()));
    return true;
  } catch {
    return false;
  }
}

export async function readCapture(id: string): Promise<{ body: Uint8Array<ArrayBuffer>; type: string } | null> {
  if (!SAFE_ID.test(id)) return null;
  for (const [type, extension] of Object.entries(EXTENSIONS)) {
    try {
      return { body: new Uint8Array(await readFile(fileFor(id, extension))), type };
    } catch {
      // Pas sous cette extension : on essaie la suivante.
    }
  }
  return null;
}
