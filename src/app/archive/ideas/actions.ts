'use server';

import { revalidatePath } from 'next/cache';
import {
  grantAccess,
  grantEdit,
  hasAccess,
  isEditor,
  revokeAll,
  verifyAccessPassword,
  verifyEditPassword,
} from '@/lib/ideasAuth';
import { archiveThought, createThought, updateThought } from '@/lib/notion';
import type { ActionState } from './types';

const IDEAS_PATH = '/archive/ideas';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? '').trim();
}

// Access password -> read-only tier.
export async function loginAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const password = String(formData.get('password') ?? '');
  if (!verifyAccessPassword(password)) {
    return { ok: false, error: '密码不对，再试一次。' };
  }
  await grantAccess();
  revalidatePath(IDEAS_PATH);
  return { ok: true };
}

// Edit password -> edit tier (must already hold read access).
export async function unlockEditAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await hasAccess())) return { ok: false, error: '请先用访问密码进入。' };
  const password = String(formData.get('password') ?? '');
  if (!verifyEditPassword(password)) {
    return { ok: false, error: '编辑密码不对，再试一次。' };
  }
  await grantEdit();
  revalidatePath(IDEAS_PATH);
  return { ok: true };
}

// Lock clears both tiers, returning to the gate.
export async function logoutAction(): Promise<void> {
  await revokeAll();
  revalidatePath(IDEAS_PATH);
}

export async function createThoughtAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isEditor())) return { ok: false, error: '需要编辑权限。' };

  const content = field(formData, 'content');
  if (!content) return { ok: false, error: '内容不能为空。' };
  const date = field(formData, 'date') || today();
  const tag = field(formData, 'tag');

  const result = await createThought({ content, date, tag: tag || null });
  if (!result.ok) return { ok: false, error: '没保存成功，待会儿再试一次。' };

  revalidatePath(IDEAS_PATH);
  return { ok: true, status: 'created', savedId: result.id };
}

export async function updateThoughtAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isEditor())) return { ok: false, error: '需要编辑权限。' };

  const id = field(formData, 'id');
  if (!id) return { ok: false, error: '缺少条目。' };
  const content = field(formData, 'content');
  if (!content) return { ok: false, error: '内容不能为空。' };
  const date = field(formData, 'date') || today();
  const tag = field(formData, 'tag');

  const result = await updateThought(id, { content, date, tag: tag === '' ? '' : tag });
  if (!result.ok) return { ok: false, error: '没保存成功，待会儿再试一次。' };

  revalidatePath(IDEAS_PATH);
  return { ok: true, status: 'updated', savedId: id };
}

export async function archiveThoughtAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isEditor())) return { ok: false, error: '需要编辑权限。' };

  const id = field(formData, 'id');
  if (!id) return { ok: false, error: '缺少条目。' };

  const result = await archiveThought(id);
  if (!result.ok) return { ok: false, error: '归档失败，待会儿再试。' };

  revalidatePath(IDEAS_PATH);
  return { ok: true, status: 'archived', savedId: id };
}
