import { and, eq, inArray } from 'drizzle-orm';
import { image, pattern, progress } from './db/schema.ts';
import type { DB } from './db/index.ts';
import { totals, type Pattern, type Progress } from '../pattern.ts';

/** All progress rows for a person, grouped by pattern id. */
export async function progressByPattern(
	db: DB,
	userId: number,
	patternIds?: number[]
): Promise<Map<number, Progress>> {
	if (patternIds && patternIds.length === 0) return new Map();
	// D1 allows at most 100 bound values per query; fall back to all of this user's rows above 90.
	const where =
		patternIds && patternIds.length <= 90
			? and(eq(progress.userId, userId), inArray(progress.patternId, patternIds))
			: eq(progress.userId, userId);
	const rows = await db
		.select({ patternId: progress.patternId, key: progress.key, done: progress.done })
		.from(progress)
		.where(where);
	const byPattern = new Map<number, Progress>();
	for (const r of rows) {
		let p = byPattern.get(r.patternId);
		if (!p) {
			p = {};
			byPattern.set(r.patternId, p);
		}
		p[r.key] = r.done;
	}
	return byPattern;
}

/** A stored pattern, with how many of its steps this person has done. */
export function withTotals(row: { data: string }, prog: Progress = {}) {
	const data = JSON.parse(row.data) as Pattern;
	return { data, ...totals(data, prog) };
}

/** Every pattern, with how far this person has got. */
export async function listPatterns(db: DB, userId: number) {
	const [rows, byPattern] = await Promise.all([
		db.select().from(pattern).orderBy(pattern.title),
		progressByPattern(db, userId)
	]);
	return rows.map((row) => {
		const { data, done, total } = withTotals(row, byPattern.get(row.id));
		return {
			slug: row.slug,
			title: row.title,
			designer: row.designer,
			craft: data.craft ?? 'crochet',
			cover: data.cover ?? null,
			done,
			total
		};
	});
}

export async function getPattern(db: DB, slug: string, userId: number) {
	const [row] = await db.select().from(pattern).where(eq(pattern.slug, slug));
	if (!row) return null;
	const byPattern = await progressByPattern(db, userId, [row.id]);
	return {
		id: row.id,
		pattern: JSON.parse(row.data) as Pattern,
		progress: byPattern.get(row.id) ?? {}
	};
}

/** Sets how many rounds of a step are done; 0 clears it. */
export async function setDone(
	db: DB,
	userId: number,
	patternId: number,
	key: string,
	done: number
) {
	const where = and(
		eq(progress.userId, userId),
		eq(progress.patternId, patternId),
		eq(progress.key, key)
	);
	if (done <= 0) {
		await db.delete(progress).where(where);
		return;
	}
	const at = new Date().toISOString();
	await db
		.insert(progress)
		.values({ userId, patternId, key, done, at })
		.onConflictDoUpdate({
			target: [progress.userId, progress.patternId, progress.key],
			set: { done, at }
		});
}

/** Starts a pattern again from the top. */
export async function resetProgress(db: DB, userId: number, patternId: number) {
	await db
		.delete(progress)
		.where(and(eq(progress.userId, userId), eq(progress.patternId, patternId)));
}

export async function getImage(db: DB, key: string) {
	const [row] = await db.select().from(image).where(eq(image.key, key));
	if (!row) return null;
	// Native base64: decoding by hand costs more CPU than the free plan allows.
	return { type: row.type, bytes: Uint8Array.fromBase64(row.data) };
}
