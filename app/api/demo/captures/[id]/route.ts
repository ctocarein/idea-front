import { SPACE_ROLES } from "@/shared/auth";
import { getSession } from "@/shared/auth/server";
import { readCapture } from "@/features/demo/api";

/**
 * Capture d'un paiement soumis, pour l'écran de validation de l'équipe (données de
 * test). Réservée aux rôles du back-office ; jamais mise en cache.
 */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !SPACE_ROLES["/admin"].includes(session.role)) {
    return new Response(null, { status: 403 });
  }
  const { id } = await context.params;
  const capture = await readCapture(id);
  if (!capture) return new Response(null, { status: 404 });
  return new Response(capture.body, {
    headers: {
      "Content-Type": capture.type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
