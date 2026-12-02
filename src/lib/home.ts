export const homeCopy = {
	viewWork: 'View selected work',
	workHeading: 'Selected work',
	allProjects: 'All projects',
	experienceHeading: 'Experience',
	allExperience: 'All experience',
	aboutHeading: 'About',
	moreAboutMe: 'More about me',
	contactHeading: "Let's talk.",
	contactLede: 'Have a role, a project, or a question about accessibility in your stack? Send me a note.',
	getInTouch: 'Get in touch',
	sampleData: 'Sample data',
} as const;

const RECENT_ROLES = 3;

type HomeSection = 'work' | 'experience' | 'about' | 'contact';

interface SocialLink {
	label: string;
	url: string;
}

export function recentRoles<T>(entries: readonly T[]): T[] {
	return entries.slice(0, RECENT_ROLES);
}

export function homeSections(
	featured: readonly unknown[],
	social: readonly SocialLink[],
): { sections: HomeSection[]; showContact: boolean } {
	const showContact = social.length > 0;
	const sections: HomeSection[] = [];
	if (featured.length > 0) sections.push('work');
	sections.push('experience', 'about');
	if (showContact) sections.push('contact');
	return { sections, showContact };
}

function isEmail(link: SocialLink): boolean {
	return link.url.startsWith('mailto:');
}

export function contactLinks<T extends SocialLink>(social: readonly T[]): (T & { primary: boolean })[] {
	return [...social.filter(isEmail), ...social.filter((link) => !isEmail(link))].map((link) => ({
		...link,
		primary: isEmail(link),
	}));
}

export function workHref(featured: readonly unknown[]): '#work' | '/projects/' {
	return featured.length > 0 ? '#work' : '/projects/';
}
