// Shared result shape for the ideas server actions. Kept out of `actions.ts`
// because a `'use server'` module may only export async functions.
export interface ActionState {
  ok: boolean;
  error?: string;
  status?: 'created' | 'updated' | 'archived';
  savedId?: string;
}

export const initialActionState: ActionState = { ok: false };
