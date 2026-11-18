import { existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export interface ResumeLinkInfo {
	format: string;
	sizeKb: number;
}

export function resumeLinkInfo(resume: string | undefined, publicDir: string): ResumeLinkInfo | null {
	if (!resume) return null;
	const file = join(publicDir, resume);
	if (!existsSync(file)) throw new Error(`Résumé file ${resume} not found in ${publicDir}`);
	return { format: extname(resume).slice(1).toUpperCase(), sizeKb: Math.ceil(statSync(file).size / 1024) };
}
