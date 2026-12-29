import { Locale } from '../../types/astrani';

export function tr(locale: Locale, fr: string, en: string): string {
  return locale === 'fr' ? fr : en;
}

/**
 * Formats raw Firestore JSON errors (from handleFirestoreError) or generic Errors
 * into a concise, readable message for the Back-Office UI.
 */
export function formatAdminError(err: unknown, locale: Locale): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  let inner = raw;
  let path = '';
  try {
    const parsed = JSON.parse(raw) as { error?: string; path?: string | null };
    if (parsed && typeof parsed.error === 'string') {
      inner = parsed.error;
      path = parsed.path ? ` (${parsed.path})` : '';
    }
  } catch {
    // Plain error string
  }

  const lower = inner.toLowerCase();
  if (lower.includes('permission') || lower.includes('missing or insufficient')) {
    return tr(
      locale,
      `Accès Firestore refusé${path}. Vérifiez que votre compte est bien administrateur vérifié.`,
      `Firestore permission denied${path}. Please verify your account has verified admin access.`
    );
  }
  if (lower.includes('requires an index') || lower.includes('failed-precondition')) {
    return tr(
      locale,
      `Index Firestore manquant${path}. Créez l’index requis dans la console Firebase.`,
      `Missing Firestore index${path}. Create the required index in Firebase Console.`
    );
  }
  if (lower.includes('quota') || lower.includes('resource-exhausted')) {
    return tr(
      locale,
      'Quota quotidien Firestore atteint. Réessayez après réinitialisation (minuit Pacifique) ou vérifiez le plan Firebase.',
      'Daily Firestore quota reached. Try again after reset (midnight Pacific) or check your Firebase plan.'
    );
  }
  return inner || tr(locale, 'Une erreur est survenue.', 'An error occurred.');
}
