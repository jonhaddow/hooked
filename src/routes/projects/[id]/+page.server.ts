import { error, fail, redirect } from '@sveltejs/kit';
import { isStatus } from '#lib/project.ts';
import { deleteProject, getProject, patternChoices, updateProject } from '#lib/server/projects.ts';
import type { Actions, PageServerLoad } from './$types';

function parseProjectId(raw: string) {
	const id = Number(raw);
	if (!Number.isInteger(id) || id <= 0) error(404, 'No such project');
	return id;
}

export const load: PageServerLoad = async ({ locals, params }) => {
	const project = await getProject(locals.db, locals.user!.id, parseProjectId(params.id));
	if (!project) error(404, 'No such project');
	return { project, patterns: await patternChoices(locals.db) };
};

export const actions: Actions = {
	save: async ({ locals, params, request }) => {
		const id = parseProjectId(params.id);
		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		if (!name) return fail(400, { error: 'Give it a name.' });
		const status = form.get('status');
		if (!isStatus(status)) return fail(400, { error: 'Choose a status.' });
		const rawPattern = form.get('pattern');
		const patternId = rawPattern ? Number(rawPattern) : null;
		if (patternId !== null) {
			if (!Number.isInteger(patternId) || patternId <= 0) {
				return fail(400, { error: 'Choose a valid pattern.' });
			}
			const choices = await patternChoices(locals.db);
			if (!choices.some((p) => p.id === patternId)) {
				return fail(400, { error: 'That pattern doesn’t exist.' });
			}
		}
		// A linked pattern's progress is its ticks; the slider's is kept for if it's unlinked.
		const percent = patternId
			? undefined
			: Math.min(100, Math.max(0, Math.round(Number(form.get('percent')) || 0)));
		const saved = await updateProject(locals.db, locals.user!.id, id, {
			name: name.slice(0, 200),
			status,
			patternId,
			percent,
			notes: String(form.get('notes') ?? '').slice(0, 20000)
		});
		if (!saved) error(404, 'No such project');
		return { saved: true };
	},
	delete: async ({ locals, params }) => {
		await deleteProject(locals.db, locals.user!.id, parseProjectId(params.id));
		redirect(303, '/projects');
	}
};
