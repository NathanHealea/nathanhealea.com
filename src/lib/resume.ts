import { existsSync, statSync } from 'node:fs';
import { extname, relative, resolve, sep } from 'node:path';

export interface ResumeLinkInfo {
	format: string;
	sizeKb: number;
}

export function resumeLinkInfo(resume: string | undefined, publicDir: string): ResumeLinkInfo | null {
	if (!resume) return null;
	const root = resolve(publicDir);
	const file = resolve(root, `.${resume}`);
	const inside = relative(root, file);
	if (inside === '' || inside === '..' || inside.startsWith(`..${sep}`)) {
		throw new Error(`Résumé path ${resume} must name a file inside ${root}`);
	}
	if (!existsSync(file) || !statSync(file).isFile()) throw new Error(`Résumé file ${resume} not found in ${root}`);
	const format = extname(file).slice(1).toUpperCase();
	if (!format) throw new Error(`Résumé file ${resume} has no extension to show as its format`);
	return { format, sizeKb: Math.ceil(statSync(file).size / 1024) };
}
